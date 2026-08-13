import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { query } from '../config/database.js';
import {
  BCRYPT_SALT_ROUNDS,
  COOKIE_MAX_AGE_DEFAULT_MS,
  COOKIE_MAX_AGE_REMEMBER_ME_MS,
  JWT_EXPIRY_DEFAULT,
  JWT_EXPIRY_REMEMBER_ME,
  LOGIN_LOCKOUT_MS,
  LOGIN_MAX_FAILED_ATTEMPTS,
  MFA_CHALLENGE_EXPIRY,
  PASSWORD_RESET_TOKEN_TTL_MS,
} from '../config/constants.js';
import {
  authenticateToken,
  AuthRequest,
  signMfaChallengeToken,
  signSessionToken,
  verifyMfaChallengeToken,
} from '../middleware/auth.js';
import {
  asyncHandler,
  badRequest,
  conflict,
  forbidden,
  notFound,
  tooManyRequests,
  unauthorized,
} from '../lib/apiError.js';
import { hashSecret } from '../lib/crypto.js';
import { generateSecureToken, generateReferralCode } from '../utils/codeGenerator.js';
import { sendWelcomeEmail, sendPasswordResetEmail, sendEmailVerificationEmail } from '../services/emailService.js';
import { trackReferralSignup } from '../services/referralService.js';
import {
  confirmEnrolment,
  disableMfa,
  getMfaStatus,
  regenerateBackupCodes,
  startEnrolment,
  verifyMfaFactor,
} from '../services/mfaService.js';
import { recordAudit } from '../services/auditService.js';

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain uppercase letter')
    .regex(/[a-z]/, 'Password must contain lowercase letter')
    .regex(/[0-9]/, 'Password must contain number'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  accountType: z.enum(['parent', 'student']).optional().default('student'),
  referralCode: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
  rememberMe: z.boolean().optional().default(false),
});

const passwordSchema = z
  .string()
  .min(8)
  .regex(/[A-Z]/)
  .regex(/[a-z]/)
  .regex(/[0-9]/);

function setAuthCookie(res: Response, token: string, rememberMe: boolean): void {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: rememberMe ? COOKIE_MAX_AGE_REMEMBER_ME_MS : COOKIE_MAX_AGE_DEFAULT_MS,
  });
}

/** Issue the real session once every factor has been satisfied. */
function issueSession(
  res: Response,
  user: { id: string; token_version?: number },
  opts: { rememberMe: boolean; mfaVerified: boolean },
): string {
  const token = signSessionToken(
    user.id,
    user.token_version ?? 0,
    opts.mfaVerified,
    opts.rememberMe ? JWT_EXPIRY_REMEMBER_ME : JWT_EXPIRY_DEFAULT,
  );
  setAuthCookie(res, token, opts.rememberMe);
  return token;
}

// Register
authRouter.post('/register', asyncHandler(async (req: Request, res: Response) => {
  const data = registerSchema.parse(req.body);

  const existingUser = await query(
    'SELECT id FROM users WHERE email = $1',
    [data.email.toLowerCase()],
  );
  if (existingUser.rows.length > 0) {
    throw conflict('Email already registered');
  }

  const passwordHash = await bcrypt.hash(data.password, BCRYPT_SALT_ROUNDS);
  // The token travels by email; only its hash is stored, so a database read
  // cannot be replayed into a verified account.
  const verificationToken = generateSecureToken();

  const result = await query(
    `INSERT INTO users (email, password_hash, name, account_type, email_verification_token)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, email, name, account_type, role, token_version`,
    [data.email.toLowerCase(), passwordHash, data.name, data.accountType, hashSecret(verificationToken)],
  );

  const user = result.rows[0];

  await query('INSERT INTO user_settings (user_id) VALUES ($1)', [user.id]);

  const referralCode = generateReferralCode(data.name);
  await query(
    'INSERT INTO user_referrals (user_id, referral_code) VALUES ($1, $2)',
    [user.id, referralCode],
  );

  if (data.referralCode) {
    await trackReferralSignup(data.referralCode, user.id);
  }

  await sendWelcomeEmail(user.email, user.name);
  await sendEmailVerificationEmail(user.email, user.name, verificationToken);

  const token = issueSession(res, user, { rememberMe: false, mfaVerified: false });

  res.status(201).json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      accountType: user.account_type,
      role: user.role,
    },
    token,
    referralCode,
  });
}));

// Login — step 1. Returns a session, or an MFA challenge when the account has
// a second factor enrolled.
authRouter.post('/login', asyncHandler(async (req: Request, res: Response) => {
  const data = loginSchema.parse(req.body);

  const result = await query(
    `SELECT u.*, COALESCE(s.tier, 'free') as subscription_tier
     FROM users u
     LEFT JOIN subscriptions s ON u.id = s.user_id AND s.status = 'active'
     WHERE u.email = $1`,
    [data.email.toLowerCase()],
  );

  if (result.rows.length === 0) {
    throw unauthorized('Invalid email or password');
  }

  const user = result.rows[0];

  if (!user.is_active) {
    throw forbidden('Account is deactivated');
  }

  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    throw tooManyRequests('Too many failed sign-in attempts. Try again shortly.');
  }

  const validPassword = await bcrypt.compare(data.password, user.password_hash);
  if (!validPassword) {
    // Lock the account for a cool-off window once the counter trips. The
    // counter is per-account, complementing the per-IP limiter in index.ts.
    const attempts = (user.failed_login_count ?? 0) + 1;
    const lockUntil =
      attempts >= LOGIN_MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOGIN_LOCKOUT_MS) : null;
    await query(
      `UPDATE users SET failed_login_count = $2, locked_until = $3 WHERE id = $1`,
      [user.id, lockUntil ? 0 : attempts, lockUntil],
    );
    throw unauthorized('Invalid email or password');
  }

  await query(
    `UPDATE users SET last_login_at = NOW(), failed_login_count = 0, locked_until = NULL WHERE id = $1`,
    [user.id],
  );

  if (user.mfa_enabled) {
    return res.json({
      mfaRequired: true,
      mfaToken: signMfaChallengeToken(user.id, MFA_CHALLENGE_EXPIRY),
      rememberMe: data.rememberMe,
    });
  }

  const token = issueSession(res, user, { rememberMe: data.rememberMe, mfaVerified: false });

  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      accountType: user.account_type,
      subscriptionTier: user.subscription_tier,
      emailVerified: user.email_verified,
      role: user.role,
      mfaEnabled: user.mfa_enabled,
    },
    token,
  });
}));

// Login — step 2. Exchange the challenge token plus a TOTP or backup code for
// a full session.
authRouter.post('/login/mfa', asyncHandler(async (req: Request, res: Response) => {
  const { mfaToken, code, rememberMe } = req.body ?? {};
  if (!mfaToken || !code) {
    throw badRequest('mfaToken and code are required');
  }

  let userId: string;
  try {
    ({ userId } = verifyMfaChallengeToken(mfaToken));
  } catch {
    throw unauthorized('This sign-in attempt expired. Start again.');
  }

  const result = await query(
    `SELECT u.*, COALESCE(s.tier, 'free') as subscription_tier
       FROM users u
       LEFT JOIN subscriptions s ON u.id = s.user_id AND s.status = 'active'
      WHERE u.id = $1 AND u.is_active = true`,
    [userId],
  );
  if (result.rows.length === 0) {
    throw unauthorized('Account unavailable');
  }

  const user = result.rows[0];
  const verification = await verifyMfaFactor(user.id, String(code));

  if (!verification.valid) {
    await recordAudit({
      actorUserId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'auth.mfa_failed',
      targetType: 'user',
      targetId: user.id,
      outcome: 'failure',
      req,
    });
    throw unauthorized('Incorrect verification code');
  }

  const token = issueSession(res, user, { rememberMe: Boolean(rememberMe), mfaVerified: true });

  await recordAudit({
    actorUserId: user.id,
    actorEmail: user.email,
    actorRole: user.role,
    action: 'auth.mfa_success',
    targetType: 'user',
    targetId: user.id,
    metadata: { method: verification.method },
    req,
  });

  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      accountType: user.account_type,
      subscriptionTier: user.subscription_tier,
      emailVerified: user.email_verified,
      role: user.role,
      mfaEnabled: true,
    },
    token,
    backupCodesRemaining: verification.backupCodesRemaining,
  });
}));

// Logout
authRouter.post('/logout', (req: Request, res: Response) => {
  res.clearCookie('token');
  res.json({ success: true });
});

// Get current user
authRouter.get('/me', authenticateToken, asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await query(
    `SELECT u.id, u.email, u.name, u.account_type, u.email_verified, u.avatar_url, u.created_at,
            u.role, u.mfa_enabled,
            COALESCE(s.tier, 'free') as subscription_tier,
            s.status as subscription_status,
            s.current_period_end,
            ur.referral_code
     FROM users u
     LEFT JOIN subscriptions s ON u.id = s.user_id AND s.status = 'active'
     LEFT JOIN user_referrals ur ON u.id = ur.user_id
     WHERE u.id = $1`,
    [req.user!.id],
  );

  if (result.rows.length === 0) {
    throw notFound('User not found');
  }

  const user = result.rows[0];

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    accountType: user.account_type,
    emailVerified: user.email_verified,
    avatarUrl: user.avatar_url,
    subscriptionTier: user.subscription_tier,
    subscriptionStatus: user.subscription_status,
    subscriptionEnds: user.current_period_end,
    referralCode: user.referral_code,
    role: user.role,
    mfaEnabled: user.mfa_enabled,
    mfaVerified: req.user!.mfaVerified,
    createdAt: user.created_at,
  });
}));

// Request password reset
authRouter.post('/forgot-password', asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) {
    throw badRequest('Email is required');
  }

  const result = await query(
    'SELECT id, name FROM users WHERE email = $1 AND is_active = true',
    [email.toLowerCase()],
  );

  // Always return success to prevent email enumeration.
  if (result.rows.length === 0) {
    return res.json({ success: true, message: 'If the email exists, a reset link will be sent' });
  }

  const user = result.rows[0];
  const resetToken = generateSecureToken();
  const expiresAt = new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MS);

  await query(
    `UPDATE users
     SET password_reset_token = $1, password_reset_expires = $2
     WHERE id = $3`,
    [hashSecret(resetToken), expiresAt, user.id],
  );

  await sendPasswordResetEmail(email, user.name, resetToken);

  res.json({ success: true, message: 'If the email exists, a reset link will be sent' });
}));

// Reset password
authRouter.post('/reset-password', asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = req.body;
  if (!token || !password) {
    throw badRequest('Token and password are required');
  }

  const passwordCheck = passwordSchema.safeParse(password);
  if (!passwordCheck.success) {
    throw badRequest('Password does not meet requirements');
  }

  const result = await query(
    `SELECT id FROM users
     WHERE password_reset_token = $1
     AND password_reset_expires > NOW()
     AND is_active = true`,
    [hashSecret(String(token))],
  );

  if (result.rows.length === 0) {
    throw badRequest('Invalid or expired reset token');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  // Bumping token_version signs out every existing session — the whole point of
  // a reset when the previous password may be in someone else's hands.
  await query(
    `UPDATE users
     SET password_hash = $1, password_reset_token = NULL, password_reset_expires = NULL,
         token_version = token_version + 1, failed_login_count = 0, locked_until = NULL,
         updated_at = NOW()
     WHERE id = $2`,
    [passwordHash, result.rows[0].id],
  );

  res.clearCookie('token');
  res.json({ success: true, message: 'Password reset successfully' });
}));

// Verify email
authRouter.get('/verify-email', asyncHandler(async (req: Request, res: Response) => {
  const { token } = req.query;
  if (!token || typeof token !== 'string') {
    throw badRequest('Verification token is required');
  }

  const result = await query(
    `UPDATE users
     SET email_verified = true, email_verification_token = NULL, updated_at = NOW()
     WHERE email_verification_token = $1 AND is_active = true
     RETURNING id`,
    [hashSecret(token)],
  );

  if (result.rows.length === 0) {
    throw badRequest('Invalid verification token');
  }

  res.json({ success: true, message: 'Email verified successfully' });
}));

// Resend verification email
authRouter.post('/resend-verification', authenticateToken, asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await query(
    'SELECT email, name, email_verified FROM users WHERE id = $1',
    [req.user!.id],
  );

  if (result.rows.length === 0) {
    throw notFound('User not found');
  }

  const user = result.rows[0];
  if (user.email_verified) {
    throw badRequest('Email already verified');
  }

  const verificationToken = generateSecureToken();
  await query(
    'UPDATE users SET email_verification_token = $1 WHERE id = $2',
    [hashSecret(verificationToken), req.user!.id],
  );

  await sendEmailVerificationEmail(user.email, user.name, verificationToken);

  res.json({ success: true, message: 'Verification email sent' });
}));

// Change password (authenticated)
authRouter.post('/change-password', authenticateToken, asyncHandler(async (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw badRequest('Current and new passwords are required');
  }

  const passwordCheck = passwordSchema.safeParse(newPassword);
  if (!passwordCheck.success) {
    throw badRequest('New password does not meet requirements');
  }

  const result = await query(
    'SELECT password_hash FROM users WHERE id = $1',
    [req.user!.id],
  );

  const validPassword = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
  if (!validPassword) {
    throw unauthorized('Current password is incorrect');
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);
  const updated = await query(
    `UPDATE users
        SET password_hash = $1, token_version = token_version + 1, updated_at = NOW()
      WHERE id = $2
      RETURNING id, token_version`,
    [passwordHash, req.user!.id],
  );

  // Other sessions are invalidated; re-issue for the caller so they stay signed
  // in on the device that made the change.
  const token = issueSession(res, updated.rows[0], {
    rememberMe: false,
    mfaVerified: req.user!.mfaVerified,
  });

  res.json({ success: true, message: 'Password changed successfully', token });
}));

// ===========================================================================
// Multi-factor authentication (self-service)
// ===========================================================================

authRouter.get('/mfa', authenticateToken, asyncHandler(async (req: AuthRequest, res: Response) => {
  res.json(await getMfaStatus(req.user!.id));
}));

/** Step 1: generate a secret. Shown once, as a QR code; nothing is enabled yet. */
authRouter.post('/mfa/setup', authenticateToken, asyncHandler(async (req: AuthRequest, res: Response) => {
  const challenge = await startEnrolment(req.user!.id, req.user!.email);
  res.json(challenge);
}));

/** Step 2: prove the authenticator works, then receive one-time backup codes. */
authRouter.post('/mfa/enable', authenticateToken, asyncHandler(async (req: AuthRequest, res: Response) => {
  const { code } = req.body ?? {};
  if (!code) throw badRequest('Verification code is required');

  let backupCodes: string[];
  try {
    backupCodes = await confirmEnrolment(req.user!.id, String(code));
  } catch (err) {
    throw badRequest(err instanceof Error ? err.message : 'Could not enable two-factor authentication');
  }

  await recordAudit({
    actorUserId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'auth.mfa_enabled',
    targetType: 'user',
    targetId: req.user!.id,
    req,
  });

  res.json({ success: true, backupCodes });
}));

/** Disabling requires the password AND a live factor — knowing one is not enough. */
authRouter.post('/mfa/disable', authenticateToken, asyncHandler(async (req: AuthRequest, res: Response) => {
  const { password, code } = req.body ?? {};
  if (!password || !code) {
    throw badRequest('Password and a current verification code are required');
  }

  const result = await query('SELECT password_hash FROM users WHERE id = $1', [req.user!.id]);
  if (result.rows.length === 0) throw notFound('User not found');

  if (!(await bcrypt.compare(password, result.rows[0].password_hash))) {
    throw unauthorized('Password is incorrect');
  }

  const verification = await verifyMfaFactor(req.user!.id, String(code));
  if (!verification.valid) {
    throw unauthorized('Incorrect verification code');
  }

  await disableMfa(req.user!.id);

  await recordAudit({
    actorUserId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'auth.mfa_disabled',
    targetType: 'user',
    targetId: req.user!.id,
    req,
  });

  res.json({ success: true });
}));

authRouter.post('/mfa/backup-codes', authenticateToken, asyncHandler(async (req: AuthRequest, res: Response) => {
  const { code } = req.body ?? {};
  if (!code) throw badRequest('A current verification code is required');

  const verification = await verifyMfaFactor(req.user!.id, String(code));
  if (!verification.valid) {
    throw unauthorized('Incorrect verification code');
  }

  const backupCodes = await regenerateBackupCodes(req.user!.id);

  await recordAudit({
    actorUserId: req.user!.id,
    actorEmail: req.user!.email,
    actorRole: req.user!.role,
    action: 'auth.mfa_backup_codes_regenerated',
    targetType: 'user',
    targetId: req.user!.id,
    req,
  });

  res.json({ success: true, backupCodes });
}));
