import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../config/database.js';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  accountType: 'parent' | 'student';
  subscriptionTier: 'free' | 'premium' | 'family';
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export async function authenticateToken(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.error('JWT_SECRET is not configured');
    return res.status(503).json({ error: 'Authentication service not configured' });
  }

  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  const cookieToken = req.cookies?.token;

  const tokenToVerify = token || cookieToken;

  if (!tokenToVerify) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(tokenToVerify, jwtSecret) as { userId: string };

    // Get user from database
    const result = await query(
      `SELECT u.id, u.email, u.name, u.account_type,
              COALESCE(s.tier, 'free') as subscription_tier
       FROM users u
       LEFT JOIN subscriptions s ON u.id = s.user_id AND s.status = 'active'
       WHERE u.id = $1 AND u.is_active = true`,
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'User not found or inactive' });
    }

    req.user = {
      id: result.rows[0].id,
      email: result.rows[0].email,
      name: result.rows[0].name,
      accountType: result.rows[0].account_type,
      subscriptionTier: result.rows[0].subscription_tier,
    };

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
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    return next();
  }

  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  const cookieToken = req.cookies?.token;

  const tokenToVerify = token || cookieToken;

  if (!tokenToVerify) {
    return next();
  }

  try {
    const decoded = jwt.verify(tokenToVerify, jwtSecret) as { userId: string };

    const result = await query(
      `SELECT u.id, u.email, u.name, u.account_type,
              COALESCE(s.tier, 'free') as subscription_tier
       FROM users u
       LEFT JOIN subscriptions s ON u.id = s.user_id AND s.status = 'active'
       WHERE u.id = $1 AND u.is_active = true`,
      [decoded.userId]
    );

    if (result.rows.length > 0) {
      req.user = {
        id: result.rows[0].id,
        email: result.rows[0].email,
        name: result.rows[0].name,
        accountType: result.rows[0].account_type,
        subscriptionTier: result.rows[0].subscription_tier,
      };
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
