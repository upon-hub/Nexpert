import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.js';
import { incrementRateLimit } from '../config/redis.js';
import { TIER_LIMITS } from '../config/stripe.js';
import { query } from '../config/database.js';

interface UserAiQuota {
  daily_request_limit: number | null;
  monthly_token_limit: string | null;
  monthly_cost_limit_usd: string | null;
  ai_disabled: boolean;
}

/**
 * Per-user overrides set in the admin console. A missing row means "tier
 * defaults apply"; a lookup failure is treated the same way so a database blip
 * cannot lock every user out of AI.
 */
async function loadQuota(userId: string): Promise<UserAiQuota | null> {
  try {
    const result = await query(
      `SELECT daily_request_limit, monthly_token_limit, monthly_cost_limit_usd, ai_disabled
         FROM ai_user_quotas WHERE user_id = $1`,
      [userId],
    );
    return result.rows[0] ?? null;
  } catch (err) {
    console.error('Failed to load AI quota override:', err);
    return null;
  }
}

/** Month-to-date spend, used only when a monthly cap is configured. */
async function monthToDateUsage(userId: string): Promise<{ tokens: number; costUsd: number }> {
  const result = await query(
    `SELECT COALESCE(SUM(tokens_input + tokens_output), 0)::bigint AS tokens,
            COALESCE(SUM(cost_estimate), 0)::numeric AS cost
       FROM ai_usage
      WHERE user_id = $1 AND created_at >= DATE_TRUNC('month', NOW())`,
    [userId],
  );
  return {
    tokens: Number(result.rows[0]?.tokens ?? 0),
    costUsd: Number(result.rows[0]?.cost ?? 0),
  };
}

// AI request rate limiting based on subscription tier, with admin overrides.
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

  const quota = await loadQuota(userId);

  if (quota?.ai_disabled) {
    return res.status(403).json({
      error: 'AI features are disabled on this account. Contact support if you think this is wrong.',
    });
  }

  const tierLimit = tier === 'family'
    ? TIER_LIMITS.family.aiRequestsPerDay
    : tier === 'premium'
      ? TIER_LIMITS.premium.aiRequestsPerDay
      : TIER_LIMITS.free.aiRequestsPerDay;
  const limit = quota?.daily_request_limit ?? tierLimit;

  // Monthly caps are checked before the counter is incremented so a blocked
  // request doesn't also consume today's allowance.
  if (quota && (quota.monthly_token_limit || quota.monthly_cost_limit_usd)) {
    try {
      const mtd = await monthToDateUsage(userId);
      const tokenCap = quota.monthly_token_limit ? Number(quota.monthly_token_limit) : null;
      const costCap = quota.monthly_cost_limit_usd ? Number(quota.monthly_cost_limit_usd) : null;

      if ((tokenCap !== null && mtd.tokens >= tokenCap) || (costCap !== null && mtd.costUsd >= costCap)) {
        return res.status(429).json({
          error: 'Monthly AI allowance reached for this account.',
          monthlyTokenLimit: tokenCap,
          monthlyCostLimitUsd: costCap,
        });
      }
    } catch (err) {
      console.error('Monthly AI quota check failed:', err);
    }
  }

  try {
    const count = await incrementRateLimit(key, 86400); // 24 hours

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

/**
 * General-purpose API rate limiter. Mirrors `aiRateLimit`'s fail policy: a
 * Redis outage fails open in development (so local work isn't blocked by an
 * optional dependency) and fails closed in production, since "rate limiting
 * silently stopped working" is exactly the moment a limiter exists to guard
 * against. Pass `failOpen: true` to override for an endpoint where availability
 * matters more than the limit (e.g. health checks) — there are none today.
 */
export function createRateLimiter(
  maxRequests: number,
  windowSeconds: number,
  keyPrefix: string = 'api',
  opts: { failOpen?: boolean } = {},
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
      const shouldFailOpen = opts.failOpen ?? process.env.NODE_ENV !== 'production';
      if (shouldFailOpen) {
        console.warn(`Rate limit check failed for "${keyPrefix}", failing open (non-production):`, error);
        return next();
      }
      console.error(`Rate limit check failed for "${keyPrefix}", failing closed:`, error);
      return res.status(503).json({ error: 'Rate limiting unavailable. Please try again shortly.' });
    }
  };
}
