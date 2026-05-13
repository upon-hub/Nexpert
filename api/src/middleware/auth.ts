import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/secrets.js';
import { getUserWithSubscription } from '../db/queries.js';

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
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  const cookieToken = req.cookies?.token;

  const tokenToVerify = token || cookieToken;

  if (!tokenToVerify) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(tokenToVerify, JWT_SECRET) as { userId: string };
    const user = await getUserWithSubscription(decoded.userId, { activeOnly: true });

    if (!user) {
      return res.status(401).json({ error: 'User not found or inactive' });
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      accountType: user.account_type,
      subscriptionTier: user.subscription_tier,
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
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  const cookieToken = req.cookies?.token;

  const tokenToVerify = token || cookieToken;

  if (!tokenToVerify) {
    return next();
  }

  try {
    const decoded = jwt.verify(tokenToVerify, JWT_SECRET) as { userId: string };
    const user = await getUserWithSubscription(decoded.userId, { activeOnly: true });

    if (user) {
      req.user = {
        id: user.id,
        email: user.email,
        name: user.name,
        accountType: user.account_type,
        subscriptionTier: user.subscription_tier,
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
