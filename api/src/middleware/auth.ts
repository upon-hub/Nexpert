import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/secrets.js';
import { getUserWithSubscription, type UserRole } from '../db/queries.js';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  accountType: 'parent' | 'student';
  subscriptionTier: 'free' | 'premium' | 'family';
  role: UserRole;
  mfaEnabled: boolean;
  /** True when this session was established by passing a second factor. */
  mfaVerified: boolean;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

/** Claims we mint. `purpose` separates full sessions from the MFA challenge step. */
export interface SessionTokenPayload {
  userId: string;
  tokenVersion: number;
  mfa: boolean;
  purpose: 'session';
}

export interface MfaChallengePayload {
  userId: string;
  purpose: 'mfa_challenge';
}

/**
 * Pinning the algorithm stops a token signed with `alg: none` (or an asymmetric
 * confusion trick) from ever reaching the verification branch.
 */
const VERIFY_OPTIONS: jwt.VerifyOptions = { algorithms: ['HS256'] };

type ExpiresIn = NonNullable<jwt.SignOptions['expiresIn']>;

export function signSessionToken(
  userId: string,
  tokenVersion: number,
  mfaVerified: boolean,
  expiresIn: ExpiresIn,
): string {
  const payload: SessionTokenPayload = {
    userId,
    tokenVersion,
    mfa: mfaVerified,
    purpose: 'session',
  };
  return jwt.sign(payload, JWT_SECRET, { expiresIn, algorithm: 'HS256' });
}

export function signMfaChallengeToken(userId: string, expiresIn: ExpiresIn): string {
  const payload: MfaChallengePayload = { userId, purpose: 'mfa_challenge' };
  return jwt.sign(payload, JWT_SECRET, { expiresIn, algorithm: 'HS256' });
}

export function verifyMfaChallengeToken(token: string): MfaChallengePayload {
  const decoded = jwt.verify(token, JWT_SECRET, VERIFY_OPTIONS) as Partial<MfaChallengePayload>;
  if (decoded.purpose !== 'mfa_challenge' || !decoded.userId) {
    throw new jwt.JsonWebTokenError('Not an MFA challenge token');
  }
  return decoded as MfaChallengePayload;
}

function extractToken(req: Request): string | undefined {
  const authHeader = req.headers['authorization'];
  const bearer = authHeader && authHeader.split(' ')[1];
  return bearer || req.cookies?.token;
}

/**
 * Resolve a session token to the live user record. The token is only trusted if
 * its `tokenVersion` still matches the database, so a password change or an
 * admin-forced logout invalidates every outstanding token immediately.
 */
async function resolveSession(token: string): Promise<AuthUser | null> {
  const decoded = jwt.verify(token, JWT_SECRET, VERIFY_OPTIONS) as Partial<SessionTokenPayload>;

  // Tokens minted before session claims existed carry no `purpose`; treat any
  // non-session purpose (e.g. an MFA challenge) as unusable here.
  if (decoded.purpose && decoded.purpose !== 'session') return null;
  if (!decoded.userId) return null;

  const user = await getUserWithSubscription(decoded.userId, { activeOnly: true });
  if (!user) return null;

  const currentVersion = user.token_version ?? 0;
  if ((decoded.tokenVersion ?? 0) !== currentVersion) return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    accountType: user.account_type,
    subscriptionTier: user.subscription_tier,
    role: user.role ?? 'user',
    mfaEnabled: user.mfa_enabled ?? false,
    mfaVerified: decoded.mfa === true,
  };
}

export async function authenticateToken(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const tokenToVerify = extractToken(req);

  if (!tokenToVerify) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const user = await resolveSession(tokenToVerify);
    if (!user) {
      return res.status(401).json({ error: 'Session is no longer valid. Please sign in again.' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

// Backward-compatible alias used by existing routes.
export const authMiddleware = authenticateToken;

// Optional auth - doesn't fail if no token, just doesn't set user
export async function optionalAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const tokenToVerify = extractToken(req);

  if (!tokenToVerify) {
    return next();
  }

  try {
    const user = await resolveSession(tokenToVerify);
    if (user) {
      req.user = user;
    }
  } catch (error) {
    // Token invalid, continue without user
  }

  next();
}

// Require specific subscription tier
export function requireTier(minimumTier: 'free' | 'premium' | 'family') {
  const tierOrder = { free: 0, premium: 1, family: 2 };

  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userTierLevel = tierOrder[req.user.subscriptionTier];
    const requiredTierLevel = tierOrder[minimumTier];

    if (userTierLevel < requiredTierLevel) {
      return res.status(403).json({
        error: 'Subscription upgrade required',
        requiredTier: minimumTier,
        currentTier: req.user.subscriptionTier,
      });
    }

    next();
  };
}
