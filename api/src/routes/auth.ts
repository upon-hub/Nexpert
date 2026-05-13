import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { query } from '../config/database.js';
import { JWT_SECRET } from '../config/secrets.js';
import {
  BCRYPT_SALT_ROUNDS,
  COOKIE_MAX_AGE_DEFAULT_MS,
  COOKIE_MAX_AGE_REMEMBER_ME_MS,
  JWT_EXPIRY_DEFAULT,
  JWT_EXPIRY_REMEMBER_ME,
  PASSWORD_RESET_TOKEN_TTL_MS,
} from '../config/constants.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import {
  asyncHandler,
  badRequest,
  conflict,
  forbidden,
  notFound,
  unauthorized,
} from '../lib/apiError.js';
import { generateSecureToken, generateReferralCode } from '../utils/codeGenerator.js';
import { sendWelcomeEmail, sendPasswordResetEmail, sendEmailVerificationEmail } from '../services/emailService.js';
import { trackReferralSignup } from '../services/referralService.js';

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
  const verificationToken = generateSecureToken();

  const result = await query(
    `INSERT INTO users (email, password_hash, name, account_type, email_verification_token)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, email, name, account_type`,
    [data.email.toLowerCase(), passwordHash, data.name, data.accountType, verificationToken],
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

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRY_DEFAULT });
  setAuthCookie(res, token, false);

  res.status(201).json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      accountType: user.account_type,
    },
    token,
    referralCode,
  });
}));

// Login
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

  const validPassword = await bcrypt.compare(data.password, user.password_hash);
  if (!validPassword) {
    throw unauthorized('Invalid email or password');
  }

  await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);

  const expiresIn = data.rememberMe ? JWT_EXPIRY_REMEMBER_ME : JWT_EXPIRY_DEFAULT;
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn });
  setAuthCookie(res, token, data.rememberMe);

  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      accountType: user.account_type,
      subscriptionTier: user.subscription_tier,
      emailVerified: user.email_verified,
    },
    token,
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
    [resetToken, expiresAt, user.id],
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
    [token],
  );

  if (result.rows.length === 0) {
    throw badRequest('Invalid or expired reset token');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  await query(
    `UPDATE users
     SET password_hash = $1, password_reset_token = NULL, password_reset_expires = NULL, updated_at = NOW()
     WHERE id = $2`,
    [passwordHash, result.rows[0].id],
  );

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
    [token],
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
    [verificationToken, req.user!.id],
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
  await query(
    'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
    [passwordHash, req.user!.id],
  );

  res.json({ success: true, message: 'Password changed successfully' });
}));
