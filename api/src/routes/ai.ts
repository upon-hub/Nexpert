/**
 * AI proxy routes - all AI requests go through server-side filtering and logging.
 * No request reaches the model without verification.
 */

import { Router, Response } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { aiRateLimit } from '../middleware/rateLimit.js';
import { generateStrategicPlanProxy, chatProxy, generateAssessmentRecommendationsProxy } from '../services/aiProxyService.js';

export const aiRouter = Router();

// Strategic plan generation - requires auth + rate limit
aiRouter.post(
  '/strategic-plan',
  authenticateToken,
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
