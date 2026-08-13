/**
 * /api/admin — the system administration surface.
 *
 * Everything below is behind `authenticateToken` plus a role check (and a
 * second factor in production). Sub-routers apply their own minimum role:
 * `support` for read-only views, `admin` for changes, `superadmin` for role
 * changes and erasure.
 */
import { Router, Response } from 'express';
import { z } from 'zod';
import { authenticateToken, AuthRequest } from '../../middleware/auth.js';
import { requireSupport, adminMfaEnforced } from '../../middleware/adminAuth.js';
import { asyncHandler } from '../../lib/apiError.js';
import { listAudit } from '../../services/auditService.js';
import { encryptionAvailable } from '../../lib/crypto.js';
import { query } from '../../config/database.js';
import { adminUsersRouter } from './users.js';
import { adminSubscriptionsRouter } from './subscriptions.js';
import { adminEmailRouter } from './email.js';
import { adminAiRouter } from './ai.js';

export const adminRouter = Router();

adminRouter.use(authenticateToken);

/** Dashboard header: platform counts plus configuration health. */
adminRouter.get(
  '/overview',
  requireSupport,
  asyncHandler(async (_req: AuthRequest, res: Response) => {
    const [users, subs, ai, admins] = await Promise.all([
      query(
        `SELECT COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE is_active)::int AS active,
                COUNT(*) FILTER (WHERE account_type = 'student')::int AS students,
                COUNT(*) FILTER (WHERE account_type = 'parent')::int AS parents,
                COUNT(*) FILTER (WHERE email_verified)::int AS verified,
                COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '30 days')::int AS new_30d
           FROM users`,
      ),
      query(
        `SELECT COUNT(*) FILTER (WHERE status = 'active')::int AS active,
                COUNT(*) FILTER (WHERE status = 'active' AND tier = 'premium')::int AS premium,
                COUNT(*) FILTER (WHERE status = 'active' AND tier = 'family')::int AS family
           FROM subscriptions`,
      ),
      query(
        `SELECT COUNT(*)::int AS requests_30d,
                COALESCE(SUM(tokens_input + tokens_output), 0)::bigint AS tokens_30d,
                COALESCE(SUM(cost_estimate), 0)::numeric AS cost_30d
           FROM ai_usage WHERE created_at > NOW() - INTERVAL '30 days'`,
      ),
      query(
        `SELECT COUNT(*)::int AS total,
                COUNT(*) FILTER (WHERE mfa_enabled)::int AS with_mfa
           FROM users WHERE role IN ('support', 'admin', 'superadmin') AND is_active = true`,
      ),
    ]);

    res.json({
      users: users.rows[0],
      subscriptions: subs.rows[0],
      ai: ai.rows[0],
      privilegedAccounts: admins.rows[0],
      health: {
        mfaEnforced: adminMfaEnforced(),
        encryptionConfigured: encryptionAvailable(),
        // A privileged account without a second factor is the gap worth surfacing.
        adminsWithoutMfa: (admins.rows[0]?.total ?? 0) - (admins.rows[0]?.with_mfa ?? 0),
      },
    });
  }),
);

const auditQuerySchema = z.object({
  action: z.string().trim().max(100).optional(),
  actorUserId: z.string().uuid().optional(),
  targetId: z.string().trim().max(128).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  limit: z.coerce.number().int().min(1).max(200).optional().default(50),
  offset: z.coerce.number().int().min(0).optional().default(0),
});

adminRouter.get(
  '/audit',
  requireSupport,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    res.json(await listAudit(auditQuerySchema.parse(req.query)));
  }),
);

adminRouter.use('/users', adminUsersRouter);
adminRouter.use('/subscriptions', adminSubscriptionsRouter);
adminRouter.use('/email', adminEmailRouter);
adminRouter.use('/ai', adminAiRouter);
