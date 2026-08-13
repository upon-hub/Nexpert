/**
 * Admin subscription management.
 *
 * These endpoints move the *local* entitlement only — they do not create,
 * change or refund anything at Stripe or PayPal. Use them for comps, pilots and
 * support fixes; billing itself stays with the provider, and every override is
 * audited so a grant can always be traced back to a person.
 */
import { Router, Response } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { requireAdmin, requireSupport, auditAs } from '../../middleware/adminAuth.js';
import { asyncHandler, notFound } from '../../lib/apiError.js';
import { maskEmail, maskName } from '../../lib/pii.js';

export const adminSubscriptionsRouter = Router();

const listSchema = z.object({
  tier: z.enum(['free', 'premium', 'family']).optional(),
  status: z.enum(['active', 'cancelled', 'expired', 'trial', 'past_due']).optional(),
  q: z.string().trim().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional().default(25),
  offset: z.coerce.number().int().min(0).optional().default(0),
});

adminSubscriptionsRouter.get(
  '/',
  requireSupport,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const params = listSchema.parse(req.query);

    const conditions: string[] = [];
    const values: unknown[] = [];

    if (params.tier) {
      values.push(params.tier);
      conditions.push(`s.tier = $${values.length}`);
    }
    if (params.status) {
      values.push(params.status);
      conditions.push(`s.status = $${values.length}`);
    }
    if (params.q) {
      values.push(`%${params.q.toLowerCase()}%`);
      conditions.push(`(LOWER(u.email) LIKE $${values.length} OR LOWER(u.name) LIKE $${values.length})`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const totalResult = await query(
      `SELECT COUNT(*)::int AS total FROM subscriptions s JOIN users u ON u.id = s.user_id ${where}`,
      values,
    );

    values.push(params.limit, params.offset);
    const rows = await query(
      `SELECT s.id, s.user_id, s.tier, s.status, s.stripe_subscription_id,
              s.current_period_start, s.current_period_end, s.cancel_at_period_end,
              s.canceled_at, s.trial_end, s.created_at,
              u.email, u.name, u.account_type
         FROM subscriptions s
         JOIN users u ON u.id = s.user_id
         ${where}
        ORDER BY s.created_at DESC
        LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values,
    );

    res.json({
      total: totalResult.rows[0]?.total ?? 0,
      limit: params.limit,
      offset: params.offset,
      subscriptions: rows.rows.map((row) => ({
        ...row,
        email: maskEmail(row.email),
        name: maskName(row.name),
      })),
    });
  }),
);

adminSubscriptionsRouter.get(
  '/summary',
  requireSupport,
  asyncHandler(async (_req: AuthRequest, res: Response) => {
    const [byTier, byStatus, recent] = await Promise.all([
      query(
        `SELECT COALESCE(s.tier::text, 'free') AS tier, COUNT(*)::int AS count
           FROM users u
           LEFT JOIN subscriptions s ON s.user_id = u.id AND s.status = 'active'
          WHERE u.is_active = true
          GROUP BY 1 ORDER BY 1`,
      ),
      query(`SELECT status::text, COUNT(*)::int AS count FROM subscriptions GROUP BY 1 ORDER BY 1`),
      query(
        `SELECT COUNT(*)::int AS count FROM subscriptions
          WHERE created_at > NOW() - INTERVAL '30 days'`,
      ),
    ]);

    res.json({
      usersByTier: byTier.rows,
      subscriptionsByStatus: byStatus.rows,
      newSubscriptions30d: recent.rows[0]?.count ?? 0,
    });
  }),
);

const overrideSchema = z.object({
  tier: z.enum(['free', 'premium', 'family']),
  status: z.enum(['active', 'cancelled', 'expired', 'trial', 'past_due']).optional().default('active'),
  /** Entitlement end date. Omit for an open-ended comp. */
  currentPeriodEnd: z.string().datetime().optional(),
  reason: z.string().trim().min(3).max(500),
});

/**
 * Set a user's entitlement directly. Any existing active row is closed first so
 * the `unique_active_subscription` index still holds.
 */
adminSubscriptionsRouter.put(
  '/users/:userId',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { userId } = req.params;
    const data = overrideSchema.parse(req.body);

    const user = await query('SELECT id, email FROM users WHERE id = $1', [userId]);
    if (user.rows.length === 0) throw notFound('User not found');

    const subscription = await withTransaction(async (client) => {
      await client.query(
        `UPDATE subscriptions SET status = 'expired', updated_at = NOW()
          WHERE user_id = $1 AND status = 'active'`,
        [userId],
      );

      const result = await client.query(
        `INSERT INTO subscriptions (user_id, tier, status, current_period_start, current_period_end)
         VALUES ($1, $2, $3, NOW(), $4)
         RETURNING id, user_id, tier, status, current_period_start, current_period_end, created_at`,
        [userId, data.tier, data.status, data.currentPeriodEnd ?? null],
      );
      return result.rows[0];
    });

    await auditAs(req)({
      action: 'subscription.overridden',
      targetType: 'user',
      targetId: userId,
      targetLabel: user.rows[0].email,
      metadata: { tier: data.tier, status: data.status, endsAt: data.currentPeriodEnd, reason: data.reason },
    });

    res.json({ subscription, note: 'Local entitlement only — no change was made at the payment provider.' });
  }),
);

adminSubscriptionsRouter.post(
  '/:id/cancel',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { reason } = z.object({ reason: z.string().trim().min(3).max(500) }).parse(req.body ?? {});

    const result = await query(
      `UPDATE subscriptions
          SET status = 'cancelled', canceled_at = NOW(), cancel_at_period_end = false, updated_at = NOW()
        WHERE id = $1
        RETURNING id, user_id, tier, status`,
      [id],
    );
    if (result.rows.length === 0) throw notFound('Subscription not found');

    await auditAs(req)({
      action: 'subscription.cancelled',
      targetType: 'subscription',
      targetId: id,
      metadata: { reason, userId: result.rows[0].user_id },
    });

    res.json({
      subscription: result.rows[0],
      note: 'Local entitlement only — cancel at the payment provider separately if billing should stop.',
    });
  }),
);
