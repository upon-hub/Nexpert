/**
 * Admin user management — student and parent accounts.
 *
 * PII posture: list and detail responses are masked by default. Unmasking is an
 * explicit `?reveal=true`, restricted to admins and written to the audit log
 * with the reason, so "who looked at this family's data" is answerable.
 *
 * Admins never see or set passwords directly. Credential recovery goes through
 * the same emailed reset flow a user would use themselves.
 */
import { Router, Response } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { query, withTransaction } from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { requireAdmin, requireSuperAdmin, requireSupport, hasRole } from '../../middleware/adminAuth.js';
import { auditAs } from '../../middleware/adminAuth.js';
import { asyncHandler, badRequest, conflict, forbidden, notFound } from '../../lib/apiError.js';
import { hashSecret, randomToken } from '../../lib/crypto.js';
import { maskEmail, maskName } from '../../lib/pii.js';
import { BCRYPT_SALT_ROUNDS, PASSWORD_RESET_TOKEN_TTL_MS } from '../../config/constants.js';
import { generateReferralCode, generateSecureToken } from '../../utils/codeGenerator.js';
import { sendEmailVerificationEmail, sendPasswordResetEmail } from '../../services/emailService.js';
import { disableMfa, getMfaStatus } from '../../services/mfaService.js';
import type { UserRole } from '../../db/queries.js';

export const adminUsersRouter = Router();

const listQuerySchema = z.object({
  q: z.string().trim().min(1).max(120).optional(),
  role: z.enum(['user', 'support', 'admin', 'superadmin']).optional(),
  accountType: z.enum(['parent', 'student']).optional(),
  tier: z.enum(['free', 'premium', 'family']).optional(),
  status: z.enum(['active', 'inactive', 'locked']).optional(),
  emailVerified: z.enum(['true', 'false']).optional(),
  sort: z.enum(['created_at', 'last_login_at', 'email']).optional().default('created_at'),
  direction: z.enum(['asc', 'desc']).optional().default('desc'),
  limit: z.coerce.number().int().min(1).max(100).optional().default(25),
  offset: z.coerce.number().int().min(0).optional().default(0),
  reveal: z.enum(['true', 'false']).optional(),
  reason: z.string().trim().max(300).optional(),
});

interface UserRow {
  id: string;
  email: string;
  name: string;
  [key: string]: unknown;
}

/** Apply the masking policy. Revealing requires admin and is audited by callers. */
function present<T extends UserRow>(row: T, reveal: boolean) {
  if (reveal) return { ...row, masked: false };
  return { ...row, email: maskEmail(row.email), name: maskName(row.name), masked: true };
}

function canReveal(req: AuthRequest, requested: boolean): boolean {
  return requested && hasRole(req.user?.role, 'admin');
}

// ---------------------------------------------------------------------------
// List
// ---------------------------------------------------------------------------
adminUsersRouter.get(
  '/',
  requireSupport,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const params = listQuerySchema.parse(req.query);
    const reveal = canReveal(req, params.reveal === 'true');

    const conditions: string[] = [];
    const values: unknown[] = [];

    if (params.q) {
      values.push(`%${params.q.toLowerCase()}%`);
      conditions.push(`(LOWER(u.email) LIKE $${values.length} OR LOWER(u.name) LIKE $${values.length})`);
    }
    if (params.role) {
      values.push(params.role);
      conditions.push(`u.role = $${values.length}`);
    }
    if (params.accountType) {
      values.push(params.accountType);
      conditions.push(`u.account_type = $${values.length}`);
    }
    if (params.status === 'active') conditions.push('u.is_active = true');
    if (params.status === 'inactive') conditions.push('u.is_active = false');
    if (params.status === 'locked') conditions.push('u.locked_until > NOW()');
    if (params.emailVerified) {
      conditions.push(`u.email_verified = ${params.emailVerified === 'true' ? 'true' : 'false'}`);
    }
    if (params.tier) {
      values.push(params.tier);
      conditions.push(`COALESCE(s.tier::text, 'free') = $${values.length}`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderColumn = { created_at: 'u.created_at', last_login_at: 'u.last_login_at', email: 'u.email' }[
      params.sort
    ];
    const direction = params.direction === 'asc' ? 'ASC' : 'DESC';

    const baseFrom = `FROM users u
      LEFT JOIN subscriptions s ON s.user_id = u.id AND s.status = 'active'`;

    const totalResult = await query(`SELECT COUNT(*)::int AS total ${baseFrom} ${where}`, values);

    values.push(params.limit, params.offset);
    const rows = await query(
      `SELECT u.id, u.email, u.name, u.account_type, u.role, u.is_active, u.email_verified,
              u.mfa_enabled, u.locked_until, u.created_at, u.last_login_at,
              COALESCE(s.tier::text, 'free') AS subscription_tier,
              s.status AS subscription_status,
              s.current_period_end,
              (SELECT COUNT(*)::int FROM student_profiles sp
                WHERE sp.user_id = u.id OR sp.parent_id = u.id) AS profile_count
       ${baseFrom}
       ${where}
       ORDER BY ${orderColumn} ${direction} NULLS LAST
       LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values,
    );

    if (reveal) {
      await auditAs(req)({
        action: 'user.pii_revealed',
        targetType: 'user_list',
        targetId: 'list',
        metadata: { filters: { ...params, reveal: undefined }, count: rows.rows.length, reason: params.reason },
      });
    }

    res.json({
      total: totalResult.rows[0]?.total ?? 0,
      limit: params.limit,
      offset: params.offset,
      masked: !reveal,
      users: rows.rows.map((row) => present(row, reveal)),
    });
  }),
);

// ---------------------------------------------------------------------------
// Detail
// ---------------------------------------------------------------------------
adminUsersRouter.get(
  '/:id',
  requireSupport,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const reveal = canReveal(req, req.query.reveal === 'true');

    const userResult = await query(
      `SELECT u.id, u.email, u.name, u.account_type, u.role, u.is_active, u.email_verified,
              u.mfa_enabled, u.avatar_url, u.locked_until, u.failed_login_count,
              u.created_at, u.updated_at, u.last_login_at, u.deactivated_at, u.deactivated_reason,
              u.stripe_customer_id
         FROM users u WHERE u.id = $1`,
      [id],
    );
    if (userResult.rows.length === 0) throw notFound('User not found');
    const user = userResult.rows[0];

    const [subscription, profiles, settings, usage, quota, mfa] = await Promise.all([
      query(
        `SELECT id, tier, status, stripe_subscription_id, current_period_start, current_period_end,
                cancel_at_period_end, canceled_at, trial_end, created_at
           FROM subscriptions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5`,
        [id],
      ),
      query(
        `SELECT id, name, curriculum, current_year_level, school, user_id, parent_id,
                assessment_completed, created_at, updated_at
           FROM student_profiles WHERE user_id = $1 OR parent_id = $1 ORDER BY created_at`,
        [id],
      ),
      query(`SELECT * FROM user_settings WHERE user_id = $1`, [id]),
      query(
        `SELECT COUNT(*)::int AS requests,
                COALESCE(SUM(tokens_input), 0)::bigint AS tokens_input,
                COALESCE(SUM(tokens_output), 0)::bigint AS tokens_output,
                COALESCE(SUM(cost_estimate), 0) AS cost_estimate,
                MAX(created_at) AS last_request_at
           FROM ai_usage WHERE user_id = $1 AND created_at > NOW() - INTERVAL '30 days'`,
        [id],
      ),
      query(`SELECT * FROM ai_user_quotas WHERE user_id = $1`, [id]),
      getMfaStatus(id),
    ]);

    await auditAs(req)({
      action: reveal ? 'user.pii_revealed' : 'user.viewed',
      targetType: 'user',
      targetId: id,
      targetLabel: user.email,
      metadata: { reveal, reason: req.query.reason },
    });

    res.json({
      user: present(user, reveal),
      subscriptions: subscription.rows,
      // Student names are PII too — mask them under the same rule.
      profiles: profiles.rows.map((p) => (reveal ? p : { ...p, name: maskName(p.name) })),
      settings: settings.rows[0] ?? null,
      aiUsage30d: usage.rows[0],
      aiQuota: quota.rows[0] ?? null,
      mfa,
      masked: !reveal,
    });
  }),
);

// ---------------------------------------------------------------------------
// Create
// ---------------------------------------------------------------------------
const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(255),
  accountType: z.enum(['parent', 'student']).default('student'),
  role: z.enum(['user', 'support', 'admin', 'superadmin']).default('user'),
  emailVerified: z.boolean().default(false),
});

adminUsersRouter.post(
  '/',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = createUserSchema.parse(req.body);

    // No privilege escalation: an admin cannot mint an account above their own.
    if (!hasRole(req.user!.role, data.role === 'superadmin' ? 'superadmin' : 'admin')) {
      throw forbidden('You cannot create an account with a role above your own');
    }

    const existing = await query('SELECT id FROM users WHERE email = $1', [data.email.toLowerCase()]);
    if (existing.rows.length > 0) throw conflict('Email already registered');

    // The account is created without a usable password: a random one is hashed
    // and the invitee sets their own through the reset link.
    const placeholderHash = await bcrypt.hash(randomToken(32), BCRYPT_SALT_ROUNDS);
    const verificationToken = generateSecureToken();
    const resetToken = generateSecureToken();

    const created = await withTransaction(async (client) => {
      const result = await client.query(
        `INSERT INTO users (email, password_hash, name, account_type, role, email_verified,
                            email_verification_token, password_reset_token, password_reset_expires)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING id, email, name, account_type, role, email_verified, created_at`,
        [
          data.email.toLowerCase(),
          placeholderHash,
          data.name,
          data.accountType,
          data.role,
          data.emailVerified,
          hashSecret(verificationToken),
          hashSecret(resetToken),
          new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MS),
        ],
      );
      const row = result.rows[0];
      await client.query('INSERT INTO user_settings (user_id) VALUES ($1)', [row.id]);
      await client.query('INSERT INTO user_referrals (user_id, referral_code) VALUES ($1, $2)', [
        row.id,
        generateReferralCode(data.name),
      ]);
      return row;
    });

    await sendPasswordResetEmail(created.email, created.name, resetToken);
    if (!data.emailVerified) {
      await sendEmailVerificationEmail(created.email, created.name, verificationToken);
    }

    await auditAs(req)({
      action: 'user.created',
      targetType: 'user',
      targetId: created.id,
      targetLabel: created.email,
      metadata: { accountType: data.accountType, role: data.role },
    });

    res
      .status(201)
      .location(`/api/admin/users/${created.id}`)
      .json({ user: present(created, true), invitationSent: true });
  }),
);

// ---------------------------------------------------------------------------
// Update profile fields
// ---------------------------------------------------------------------------
const updateUserSchema = z.object({
  name: z.string().min(2).max(255).optional(),
  accountType: z.enum(['parent', 'student']).optional(),
  emailVerified: z.boolean().optional(),
  isActive: z.boolean().optional(),
  deactivatedReason: z.string().max(500).optional(),
});

adminUsersRouter.patch(
  '/:id',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = updateUserSchema.parse(req.body);

    const existing = await query('SELECT id, email, role, is_active FROM users WHERE id = $1', [id]);
    if (existing.rows.length === 0) throw notFound('User not found');

    // Only a superadmin may act on another privileged account.
    if (hasRole(existing.rows[0].role, 'admin') && !hasRole(req.user!.role, 'superadmin')) {
      throw forbidden('Only a superadmin can modify another admin account');
    }

    const sets: string[] = [];
    const values: unknown[] = [];
    const assign = (column: string, value: unknown) => {
      values.push(value);
      sets.push(`${column} = $${values.length}`);
    };

    if (data.name !== undefined) assign('name', data.name);
    if (data.accountType !== undefined) assign('account_type', data.accountType);
    if (data.emailVerified !== undefined) assign('email_verified', data.emailVerified);
    if (data.isActive !== undefined) {
      assign('is_active', data.isActive);
      assign('deactivated_at', data.isActive ? null : new Date());
      assign('deactivated_reason', data.isActive ? null : (data.deactivatedReason ?? 'Deactivated by admin'));
      if (!data.isActive) {
        // Kill live sessions the moment the account is switched off.
        sets.push('token_version = token_version + 1');
      }
    }

    if (sets.length === 0) throw badRequest('No updates provided');

    sets.push('updated_at = NOW()');
    values.push(id);

    const result = await query(
      `UPDATE users SET ${sets.join(', ')} WHERE id = $${values.length}
       RETURNING id, email, name, account_type, role, is_active, email_verified, mfa_enabled, updated_at`,
      values,
    );

    await auditAs(req)({
      action: 'user.updated',
      targetType: 'user',
      targetId: id,
      targetLabel: existing.rows[0].email,
      metadata: { changes: data },
    });

    res.json({ user: present(result.rows[0], true) });
  }),
);

// ---------------------------------------------------------------------------
// Change email (re-verification required)
// ---------------------------------------------------------------------------
adminUsersRouter.patch(
  '/:id/email',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { email } = z.object({ email: z.string().email() }).parse(req.body);

    const existing = await query('SELECT id, email, name, role FROM users WHERE id = $1', [id]);
    if (existing.rows.length === 0) throw notFound('User not found');
    if (hasRole(existing.rows[0].role, 'admin') && !hasRole(req.user!.role, 'superadmin')) {
      throw forbidden('Only a superadmin can modify another admin account');
    }

    const taken = await query('SELECT id FROM users WHERE email = $1 AND id <> $2', [
      email.toLowerCase(),
      id,
    ]);
    if (taken.rows.length > 0) throw conflict('That email is already in use');

    const verificationToken = generateSecureToken();
    const result = await query(
      `UPDATE users
          SET email = $2, email_verified = false, email_verification_token = $3,
              token_version = token_version + 1, updated_at = NOW()
        WHERE id = $1
        RETURNING id, email, name, account_type, role, is_active, email_verified`,
      [id, email.toLowerCase(), hashSecret(verificationToken)],
    );

    await sendEmailVerificationEmail(result.rows[0].email, result.rows[0].name, verificationToken);

    await auditAs(req)({
      action: 'user.email_changed',
      targetType: 'user',
      targetId: id,
      targetLabel: existing.rows[0].email,
      metadata: { from: maskEmail(existing.rows[0].email), to: maskEmail(email) },
    });

    res.json({ user: present(result.rows[0], true), verificationSent: true });
  }),
);

// ---------------------------------------------------------------------------
// Credential actions
// ---------------------------------------------------------------------------

/** Send the standard reset email. Admins never choose a user's password. */
adminUsersRouter.post(
  '/:id/password-reset',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const result = await query('SELECT id, email, name FROM users WHERE id = $1 AND is_active = true', [id]);
    if (result.rows.length === 0) throw notFound('Active user not found');

    const user = result.rows[0];
    const resetToken = generateSecureToken();
    await query(
      `UPDATE users SET password_reset_token = $2, password_reset_expires = $3 WHERE id = $1`,
      [id, hashSecret(resetToken), new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MS)],
    );
    await sendPasswordResetEmail(user.email, user.name, resetToken);

    await auditAs(req)({
      action: 'user.password_reset_sent',
      targetType: 'user',
      targetId: id,
      targetLabel: user.email,
    });

    res.json({ success: true, message: 'Password reset email sent' });
  }),
);

/** Invalidate every outstanding session for the account. */
adminUsersRouter.post(
  '/:id/force-logout',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const result = await query(
      `UPDATE users SET token_version = token_version + 1, updated_at = NOW()
        WHERE id = $1 RETURNING id, email`,
      [id],
    );
    if (result.rows.length === 0) throw notFound('User not found');

    await auditAs(req)({
      action: 'user.sessions_revoked',
      targetType: 'user',
      targetId: id,
      targetLabel: result.rows[0].email,
    });

    res.json({ success: true });
  }),
);

adminUsersRouter.post(
  '/:id/unlock',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const result = await query(
      `UPDATE users SET failed_login_count = 0, locked_until = NULL WHERE id = $1 RETURNING id, email`,
      [id],
    );
    if (result.rows.length === 0) throw notFound('User not found');

    await auditAs(req)({
      action: 'user.unlocked',
      targetType: 'user',
      targetId: id,
      targetLabel: result.rows[0].email,
    });

    res.json({ success: true });
  }),
);

/**
 * Clear a lost second factor. Deliberately cannot target your own account —
 * self-service removal requires password + a live code, and this path would
 * otherwise be a way around that.
 */
adminUsersRouter.post(
  '/:id/mfa/reset',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    if (id === req.user!.id) {
      throw forbidden('Use the account security page to change your own second factor');
    }

    const result = await query('SELECT id, email, role FROM users WHERE id = $1', [id]);
    if (result.rows.length === 0) throw notFound('User not found');
    if (hasRole(result.rows[0].role, 'admin') && !hasRole(req.user!.role, 'superadmin')) {
      throw forbidden('Only a superadmin can reset MFA on another admin account');
    }

    await disableMfa(id);
    // Anyone holding a session established with the old factor is signed out.
    await query('UPDATE users SET token_version = token_version + 1 WHERE id = $1', [id]);

    await auditAs(req)({
      action: 'user.mfa_reset',
      targetType: 'user',
      targetId: id,
      targetLabel: result.rows[0].email,
    });

    res.json({ success: true });
  }),
);

// ---------------------------------------------------------------------------
// Role changes (superadmin only)
// ---------------------------------------------------------------------------
adminUsersRouter.patch(
  '/:id/role',
  requireSuperAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { role } = z.object({ role: z.enum(['user', 'support', 'admin', 'superadmin']) }).parse(req.body);

    if (id === req.user!.id) {
      throw forbidden('You cannot change your own role');
    }

    const existing = await query('SELECT id, email, role FROM users WHERE id = $1', [id]);
    if (existing.rows.length === 0) throw notFound('User not found');

    // Never leave the system without a superadmin.
    if (existing.rows[0].role === 'superadmin' && role !== 'superadmin') {
      const remaining = await query(
        `SELECT COUNT(*)::int AS count FROM users WHERE role = 'superadmin' AND is_active = true AND id <> $1`,
        [id],
      );
      if ((remaining.rows[0]?.count ?? 0) === 0) {
        throw badRequest('At least one active superadmin must remain');
      }
    }

    const result = await query(
      `UPDATE users SET role = $2, token_version = token_version + 1, updated_at = NOW()
        WHERE id = $1 RETURNING id, email, name, role`,
      [id, role],
    );

    await auditAs(req)({
      action: 'user.role_changed',
      targetType: 'user',
      targetId: id,
      targetLabel: existing.rows[0].email,
      metadata: { from: existing.rows[0].role, to: role },
    });

    res.json({ user: present(result.rows[0], true) });
  }),
);

// ---------------------------------------------------------------------------
// Deactivate / erase
// ---------------------------------------------------------------------------
adminUsersRouter.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const anonymize = req.query.anonymize === 'true';
    const reason = typeof req.query.reason === 'string' ? req.query.reason.slice(0, 500) : null;

    if (id === req.user!.id) throw forbidden('You cannot deactivate your own account here');

    const existing = await query('SELECT id, email, role FROM users WHERE id = $1', [id]);
    if (existing.rows.length === 0) throw notFound('User not found');
    if (hasRole(existing.rows[0].role, 'admin') && !hasRole(req.user!.role, 'superadmin')) {
      throw forbidden('Only a superadmin can deactivate another admin account');
    }

    if (anonymize) {
      // Erasure (GDPR Art. 17): identifiers are destroyed in place while the
      // rows stay for referential integrity and financial records.
      if (!hasRole(req.user!.role, 'superadmin')) {
        throw forbidden('Only a superadmin can anonymize an account');
      }

      await withTransaction(async (client) => {
        await client.query(
          `UPDATE users
              SET email = 'erased+' || id || '@invalid.local',
                  name = 'Erased user',
                  avatar_url = NULL,
                  password_hash = $2,
                  email_verification_token = NULL,
                  password_reset_token = NULL,
                  password_reset_expires = NULL,
                  is_active = false,
                  mfa_enabled = false,
                  token_version = token_version + 1,
                  deactivated_at = NOW(),
                  deactivated_reason = $3,
                  updated_at = NOW()
            WHERE id = $1`,
          [id, await bcrypt.hash(randomToken(32), BCRYPT_SALT_ROUNDS), reason ?? 'Erasure request'],
        );
        await client.query('DELETE FROM user_mfa WHERE user_id = $1', [id]);
        await client.query('DELETE FROM user_mfa_backup_codes WHERE user_id = $1', [id]);
        await client.query(`UPDATE student_profiles SET name = 'Erased student' WHERE user_id = $1`, [id]);
      });

      await auditAs(req)({
        action: 'user.anonymized',
        targetType: 'user',
        targetId: id,
        targetLabel: existing.rows[0].email,
        metadata: { reason },
      });

      return res.json({ success: true, anonymized: true });
    }

    await query(
      `UPDATE users
          SET is_active = false, deactivated_at = NOW(), deactivated_reason = $2,
              token_version = token_version + 1, updated_at = NOW()
        WHERE id = $1`,
      [id, reason ?? 'Deactivated by admin'],
    );

    await auditAs(req)({
      action: 'user.deactivated',
      targetType: 'user',
      targetId: id,
      targetLabel: existing.rows[0].email,
      metadata: { reason },
    });

    res.json({ success: true, anonymized: false });
  }),
);
