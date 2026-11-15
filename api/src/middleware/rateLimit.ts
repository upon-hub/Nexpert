import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.js';
import { incrementRateLimit } from '../config/redis.js';
import { TIER_LIMITS } from '../config/stripe.js';

// AI request rate limiting based on subscription tier
export async function aiRateLimit(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const userId = req.user.id;
  const tier = req.user.subscriptionTier;
  const isFree = tier === 'free';
  // Free accounts: a small LIFETIME cap (a few usages, then upgrade).
  // Premium/family: a daily allowance. windowSeconds<=0 means no expiry.
  const key = isFree
    ? `ai:free-lifetime:${userId}`
    : `ai:${userId}:${new Date().toISOString().split('T')[0]}`;
  const ttl = isFree ? 0 : 86400;

  try {
    const count = await incrementRateLimit(key, ttl);
    const limit = tier === 'family'
      ? TIER_LIMITS.family.aiRequestsPerDay
      : tier === 'premium'
        ? TIER_LIMITS.premium.aiRequestsPerDay
        : TIER_LIMITS.free.aiRequestsLifetime;

    res.setHeader('X-RateLimit-Limit', limit);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, limit - count));

    if (count > limit) {
      return res.status(429).json({
        error: 'AI request limit exceeded',
        limit,
        remaining: 0,
        resetAt: isFree ? null : new Date(new Date().setHours(24, 0, 0, 0)).toISOString(),
        upgradeUrl: isFree ? '/pricing' : undefined,
      });
    }

    next();
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      // Local development often runs without Redis. Fail open so registration,
      // login, and AI smoke tests can run against the local Postgres-only stack.
      console.warn('AI rate limit skipped in non-production (Redis unavailable):', error);
      res.setHeader('X-RateLimit-Limit', 'dev-unlimited');
      res.setHeader('X-RateLimit-Remaining', 'dev-unlimited');
      return next();
    }

    // Redis is down — fail closed in production for AI endpoints to prevent cost explosion.
    console.error('AI rate limit check failed (Redis down):', error);
    return res.status(503).json({
      error: 'Rate limiting unavailable. Please try again shortly.',
    });
  }
}

// General API rate limiting
export function createRateLimiter(
  maxRequests: number,
  windowSeconds: number,
  keyPrefix: string = 'api'
) {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    const identifier = req.user?.id || req.ip || 'anonymous';
    const key = `${keyPrefix}:${identifier}`;

    try {
      const count = await incrementRateLimit(key, windowSeconds);

      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - count));

      if (count > maxRequests) {
        return res.status(429).json({
          error: 'Rate limit exceeded',
          retryAfter: windowSeconds,
        });
      }

      next();
    } catch (error) {
      console.error('Rate limit check failed:', error);
      next();
    }
  };
}
