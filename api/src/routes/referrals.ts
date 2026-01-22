import { Router, Request, Response } from 'express';
import { authenticateToken, optionalAuth, AuthRequest } from '../middleware/auth.js';
import {
  getOrCreateReferralProfile,
  getReferralByCode,
  trackReferralClick,
  getReferralStats,
  getReferralActivity,
  getTierInfo,
  createStripeCouponForReferral,
} from '../services/referralService.js';

export const referralsRouter = Router();

// Get referral info by code (public - for landing page)
referralsRouter.get('/code/:code', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { code } = req.params;

    const referral = await getReferralByCode(code);

    if (!referral) {
      return res.status(404).json({ error: 'Referral code not found' });
    }

    const tierInfo = getTierInfo(referral.total_conversions);

    // Track click if not the referrer themselves
    if (!req.user || req.user.id !== referral.user_id) {
      const ip = req.ip || req.headers['x-forwarded-for'] as string || 'unknown';
      const userAgent = req.headers['user-agent'] || 'unknown';

      await trackReferralClick(code, ip, userAgent);
    }

    res.json({
      referrerName: referral.name.split(' ')[0], // First name only
      discountPercentage: tierInfo.discountPercentage,
      code: code.toUpperCase(),
    });
  } catch (error) {
    console.error('Get referral code error:', error);
    res.status(500).json({ error: 'Failed to get referral info' });
  }
});

// Get current user's referral profile
referralsRouter.get('/profile', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await getOrCreateReferralProfile(req.user!.id, req.user!.name);
    const stats = await getReferralStats(req.user!.id);

    res.json({
      ...profile,
      ...stats,
      referralUrl: `${process.env.FRONTEND_URL}/r/${profile.referral_code}`,
    });
  } catch (error) {
    console.error('Get referral profile error:', error);
    res.status(500).json({ error: 'Failed to get referral profile' });
  }
});

// Get referral statistics
referralsRouter.get('/stats', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const stats = await getReferralStats(req.user!.id);

    if (!stats) {
      // Create referral profile if it doesn't exist
      await getOrCreateReferralProfile(req.user!.id, req.user!.name);
      const newStats = await getReferralStats(req.user!.id);
      return res.json(newStats);
    }

    res.json(stats);
  } catch (error) {
    console.error('Get referral stats error:', error);
    res.status(500).json({ error: 'Failed to get referral stats' });
  }
});

// Get referral activity/history
referralsRouter.get('/activity', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const activity = await getReferralActivity(req.user!.id, Math.min(limit, 50));

    res.json(activity);
  } catch (error) {
    console.error('Get referral activity error:', error);
    res.status(500).json({ error: 'Failed to get referral activity' });
  }
});

// Get tier information
referralsRouter.get('/tiers', (req: Request, res: Response) => {
  res.json({
    tiers: [
      {
        name: 'Starter',
        id: 'starter',
        minConversions: 1,
        maxConversions: 2,
        newUserDiscount: 15,
        referrerReward: '1 month free',
        effectiveValue: '$8.33/referral',
      },
      {
        name: 'Advocate',
        id: 'advocate',
        minConversions: 3,
        maxConversions: 5,
        newUserDiscount: 20,
        referrerReward: '2 months free',
        effectiveValue: '$16.66/referral',
      },
      {
        name: 'Champion',
        id: 'champion',
        minConversions: 6,
        maxConversions: 10,
        newUserDiscount: 25,
        referrerReward: '3 months free',
        effectiveValue: '$25/referral',
      },
      {
        name: 'Ambassador',
        id: 'ambassador',
        minConversions: 10,
        maxConversions: null,
        newUserDiscount: 30,
        referrerReward: 'FREE year',
        effectiveValue: '$99.99 total',
        badge: true,
      },
    ],
  });
});

// Generate share content
referralsRouter.get('/share-content', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await getOrCreateReferralProfile(req.user!.id, req.user!.name);
    const stats = await getReferralStats(req.user!.id);
    const discountPercentage = stats?.tierInfo.discountPercentage || 15;

    const referralUrl = `${process.env.FRONTEND_URL}/r/${profile.referral_code}`;

    res.json({
      referralUrl,
      referralCode: profile.referral_code,
      discountPercentage,
      messages: {
        whatsapp: `Check out Nexpert for university planning! Use my link for ${discountPercentage}% off your first year: ${referralUrl}`,
        email: {
          subject: `Get ${discountPercentage}% off Nexpert - University Planning Made Easy`,
          body: `Hi!\n\nI've been using Nexpert to plan my academic journey and thought you might find it useful too.\n\nUse my referral link to get ${discountPercentage}% off your first year:\n${referralUrl}\n\nIt's helped me with:\n- Finding the right university courses\n- Creating a strategic study plan\n- Getting personalized AI recommendations\n\nCheck it out!`,
        },
        twitter: `Planning your university journey? Check out Nexpert! Use my link for ${discountPercentage}% off: ${referralUrl} #education #university`,
        generic: `Join me on Nexpert and get ${discountPercentage}% off your first year! ${referralUrl}`,
      },
    });
  } catch (error) {
    console.error('Get share content error:', error);
    res.status(500).json({ error: 'Failed to generate share content' });
  }
});

// Get Stripe coupon for checkout (internal use)
referralsRouter.post('/stripe-coupon', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { referralCode } = req.body;

    if (!referralCode) {
      return res.status(400).json({ error: 'Referral code required' });
    }

    const referral = await getReferralByCode(referralCode);
    if (!referral) {
      return res.status(404).json({ error: 'Invalid referral code' });
    }

    // Don't allow self-referral
    if (referral.user_id === req.user!.id) {
      return res.status(400).json({ error: 'Cannot use your own referral code' });
    }

    const tierInfo = getTierInfo(referral.total_conversions);
    const couponId = await createStripeCouponForReferral(tierInfo.discountPercentage);

    res.json({
      couponId,
      discountPercentage: tierInfo.discountPercentage,
    });
  } catch (error) {
    console.error('Create Stripe coupon error:', error);
    res.status(500).json({ error: 'Failed to create coupon' });
  }
});
