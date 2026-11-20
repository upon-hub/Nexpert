/**
 * AI proxy routes - all AI requests go through server-side filtering and logging.
 * No request reaches the model without verification.
 */

import crypto from 'crypto';
import { Router, Response, NextFunction } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { aiRateLimit } from '../middleware/rateLimit.js';
import { redis, connectRedis } from '../config/redis.js';
import { generateStrategicPlanProxy, chatProxy, generateAssessmentRecommendationsProxy } from '../services/aiProxyService.js';

const SP_CACHE_TTL_SECONDS = 7 * 24 * 3600;

function strategicPlanCacheKey(userId: string, profile: Record<string, any>): string {
  const canonical = JSON.stringify({
    degreeTarget: profile.degreeTarget ?? '',
    majorTarget: profile.majorTarget ?? '',
    currentYearLevel: profile.currentYearLevel ?? '',
    curriculum: profile.curriculum ?? '',
    interests: [...(profile.interests ?? [])].sort(),
    targetUniversities: [...(profile.targetUniversities ?? [])].sort(),
  });
  const hash = crypto.createHash('sha1').update(canonical).digest('hex').slice(0, 16);
  return `ai:sp-cache:${userId}:${hash}`;
}

async function strategicPlanCacheCheck(req: AuthRequest, res: Response, next: NextFunction): Promise<Response | void> {
  try {
    if (!redis.isOpen) await connectRedis();
    const key = strategicPlanCacheKey(req.user!.id, req.body);
    const cached = await redis.get(key);
    if (cached) {
      const parsed = JSON.parse(cached);
      res.setHeader('X-Cache', 'HIT');
      return res.json({ data: parsed.data, tokenUsage: parsed.tokenUsage, cached: true });
    }
    res.locals.spCacheKey = key;
    next();
  } catch (e) {
    next();
  }
}

async function cacheStrategicPlan(userId: string, profile: Record<string, any>, result: any): Promise<void> {
  try {
    if (!redis.isOpen) await connectRedis();
    const key = strategicPlanCacheKey(userId, profile);
    await redis.set(key, JSON.stringify({ data: result.data, tokenUsage: result.tokenUsage }), { EX: SP_CACHE_TTL_SECONDS });
  } catch (e) {
    console.warn('strategic-plan cache write failed:', e);
  }
}

export const aiRouter = Router();

// Strategic plan generation - requires auth + rate limit
aiRouter.post(
  '/strategic-plan',
  authenticateToken,
  strategicPlanCacheCheck,
  aiRateLimit,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const profile = req.body;

      if (!profile) {
        return res.status(400).json({ error: 'Profile is required' });
      }

      const result = await generateStrategicPlanProxy(userId, profile);

      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }

      await cacheStrategicPlan(userId, profile, result);

      return res.json({
        data: result.data,
        tokenUsage: result.tokenUsage,
      });
    } catch (err: any) {
      console.error('Strategic plan route error:', err);
      return res.status(500).json({ error: 'Failed to generate strategic plan' });
    }
  }
);

// Assessment-driven recommendations (universities/majors/careers from RIASEC +
// Tahatū) - requires auth + rate limit. Replaces the old client-side static
// lookup tables in services/recommendationService.ts with a real model call.
aiRouter.post(
  '/assessment-recommendations',
  authenticateToken,
  aiRateLimit,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const { assessmentProfile, achievements, targetDegree, targetMajor } = req.body || {};

      if (!assessmentProfile) {
        return res.status(400).json({ error: 'assessmentProfile is required' });
      }

      const result = await generateAssessmentRecommendationsProxy(userId, {
        assessmentProfile,
        achievements,
        targetDegree,
        targetMajor,
      });

      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }

      return res.json({
        data: result.data,
        tokenUsage: result.tokenUsage,
      });
    } catch (err: any) {
      console.error('Assessment recommendations route error:', err);
      return res.status(500).json({ error: 'Failed to generate assessment recommendations' });
    }
  }
);

// Chat with counselor - requires auth + rate limit
aiRouter.post(
  '/chat',
  authenticateToken,
  aiRateLimit,
  async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const { message, history = [] } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: 'Message is required' });
      }

      const result = await chatProxy(userId, message, history);

      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }

      return res.json({
        message: result.data,
        tokenUsage: result.tokenUsage,
      });
    } catch (err: any) {
      console.error('Chat route error:', err);
      return res.status(500).json({ error: 'Failed to get AI response' });
    }
  }
);
