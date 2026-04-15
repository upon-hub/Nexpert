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
  const key = `ai:${userId}:${new Date().toISOString().split('T')[0]}`;

  try {
    const count = await incrementRateLimit(key, 86400); // 24 hours
    const limit = tier === 'family'
      ? TIER_LIMITS.family.aiRequestsPerDay
      : tier === 'premium'
        ? TIER_LIMITS.premium.aiRequestsPerDay
        : TIER_LIMITS.free.aiRequestsPerDay;

    res.setHeader('X-RateLimit-Limit', limit);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, limit - count));

    if (count > limit) {
      return res.status(429).json({
        error: 'AI request limit exceeded',
        limit,
        remaining: 0,
        resetAt: new Date(new Date().setHours(24, 0, 0, 0)).toISOString(),
        upgradeUrl: tier === 'free' ? '/pricing' : undefined,
      });
    }

    next();
  } catch (error) {
    // Redis is down — fail closed for AI endpoints to prevent cost explosion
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
