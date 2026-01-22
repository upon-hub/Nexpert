import { query, withTransaction } from '../config/database.js';
import { generateReferralCode } from '../utils/codeGenerator.js';
import { sendReferralRewardEmail } from './emailService.js';
import { stripe } from '../config/stripe.js';

export interface ReferralTierInfo {
  tier: 'starter' | 'advocate' | 'champion' | 'ambassador';
  discountPercentage: number;
  rewardMonths: number;
  rewardType: string;
  nextTier: string | null;
  conversionsToNextTier: number;
}

// Tier configuration
const TIER_CONFIG = {
  starter: {
    minConversions: 0,
    maxConversions: 2,
    discountPercentage: 15,
    rewardMonths: 1,
    rewardType: '1_month_free',
    nextTier: 'advocate',
  },
  advocate: {
    minConversions: 3,
    maxConversions: 5,
    discountPercentage: 20,
    rewardMonths: 2,
    rewardType: '2_months_free',
    nextTier: 'champion',
  },
  champion: {
    minConversions: 6,
    maxConversions: 9,
    discountPercentage: 25,
    rewardMonths: 3,
    rewardType: '3_months_free',
    nextTier: 'ambassador',
  },
  ambassador: {
    minConversions: 10,
    maxConversions: Infinity,
    discountPercentage: 30,
    rewardMonths: 12,
    rewardType: 'free_year',
    nextTier: null,
  },
};

export function calculateTier(conversions: number): keyof typeof TIER_CONFIG {
  if (conversions >= 10) return 'ambassador';
  if (conversions >= 6) return 'champion';
  if (conversions >= 3) return 'advocate';
  return 'starter';
}

export function getTierInfo(conversions: number): ReferralTierInfo {
  const tier = calculateTier(conversions);
  const config = TIER_CONFIG[tier];

  let conversionsToNextTier = 0;
  if (config.nextTier) {
    const nextConfig = TIER_CONFIG[config.nextTier as keyof typeof TIER_CONFIG];
    conversionsToNextTier = nextConfig.minConversions - conversions;
  }

  return {
    tier,
    discountPercentage: config.discountPercentage,
    rewardMonths: config.rewardMonths,
    rewardType: config.rewardType,
    nextTier: config.nextTier,
    conversionsToNextTier: Math.max(0, conversionsToNextTier),
  };
}

export async function getOrCreateReferralProfile(userId: string, userName?: string) {
  // Check if profile exists
  const existing = await query(
    'SELECT * FROM user_referrals WHERE user_id = $1',
    [userId]
  );

  if (existing.rows.length > 0) {
    return existing.rows[0];
  }

  // Create new profile
  const referralCode = generateReferralCode(userName);

  const result = await query(
    `INSERT INTO user_referrals (user_id, referral_code)
     VALUES ($1, $2)
     RETURNING *`,
    [userId, referralCode]
  );

  return result.rows[0];
}

export async function getReferralByCode(code: string) {
  const result = await query(
    `SELECT ur.*, u.name, u.email
     FROM user_referrals ur
     JOIN users u ON ur.user_id = u.id
     WHERE UPPER(ur.referral_code) = UPPER($1)`,
    [code]
  );

  return result.rows[0] || null;
}

export async function trackReferralClick(
  referralCode: string,
  ipAddress: string,
  userAgent: string
) {
  // Find the referral profile
  const referral = await getReferralByCode(referralCode);
  if (!referral) {
    return null;
  }

  // Create referral tracking record
  const result = await query(
    `INSERT INTO referrals (referrer_id, referral_code, tier_at_referral, ip_address, user_agent, clicked_at, status)
     VALUES ($1, $2, $3, $4, $5, NOW(), 'clicked')
     RETURNING id`,
    [referral.user_id, referralCode, referral.current_tier, ipAddress, userAgent]
  );

  // Increment click count
  await query(
    `UPDATE user_referrals
     SET total_clicks = total_clicks + 1, updated_at = NOW()
     WHERE user_id = $1`,
    [referral.user_id]
  );

  return {
    referralId: result.rows[0].id,
    discountPercentage: getTierInfo(referral.total_conversions).discountPercentage,
  };
}

export async function trackReferralSignup(referralCode: string, newUserId: string) {
  // Find the referral tracking record
  const referral = await getReferralByCode(referralCode);
  if (!referral) {
    return null;
  }

  // Update referral record
  await query(
    `UPDATE referrals
     SET referred_user_id = $1, signed_up_at = NOW(), status = 'signed_up'
     WHERE referral_code = $2 AND referred_user_id IS NULL
     ORDER BY created_at DESC
     LIMIT 1`,
    [newUserId, referralCode]
  );

  // Increment signup count
  await query(
    `UPDATE user_referrals
     SET total_signups = total_signups + 1, updated_at = NOW()
     WHERE user_id = $1`,
    [referral.user_id]
  );

  return referral;
}

export async function processReferralConversion(
  referralCode: string,
  subscribedUserId: string,
  amountPaid: number
) {
  return withTransaction(async (client) => {
    // Get referral info
    const referralResult = await client.query(
      `SELECT ur.*, u.name as referrer_name, u.email as referrer_email
       FROM user_referrals ur
       JOIN users u ON ur.user_id = u.id
       WHERE UPPER(ur.referral_code) = UPPER($1)`,
      [referralCode]
    );

    if (referralResult.rows.length === 0) {
      return null;
    }

    const referrer = referralResult.rows[0];
    const tierInfo = getTierInfo(referrer.total_conversions);

    // Calculate discount and reward
    const discountPercentage = tierInfo.discountPercentage;
    const discountAmount = (amountPaid * discountPercentage) / 100;
    const rewardMonths = tierInfo.rewardMonths;

    // Update referral record
    await client.query(
      `UPDATE referrals
       SET subscribed_at = NOW(),
           status = 'subscribed',
           discount_percentage = $1,
           discount_amount = $2,
           reward_type = $3,
           reward_months = $4
       WHERE referral_code = $5 AND referred_user_id = $6`,
      [discountPercentage, discountAmount, tierInfo.rewardType, rewardMonths, referralCode, subscribedUserId]
    );

    // Update referrer stats
    const newConversions = referrer.total_conversions + 1;
    const newTier = calculateTier(newConversions);
    const isAmbassador = newTier === 'ambassador';

    await client.query(
      `UPDATE user_referrals
       SET total_conversions = $1,
           current_tier = $2,
           free_months_earned = free_months_earned + $3,
           total_rewards_earned = total_rewards_earned + $4,
           is_ambassador = $5,
           ambassador_since = CASE WHEN $5 AND ambassador_since IS NULL THEN NOW() ELSE ambassador_since END,
           updated_at = NOW()
       WHERE user_id = $6`,
      [newConversions, newTier, rewardMonths, discountAmount, isAmbassador, referrer.user_id]
    );

    // Mark as rewarded
    await client.query(
      `UPDATE referrals
       SET status = 'rewarded', rewarded_at = NOW()
       WHERE referral_code = $1 AND referred_user_id = $2`,
      [referralCode, subscribedUserId]
    );

    // Extend referrer's subscription
    await extendSubscription(referrer.user_id, rewardMonths);

    // Send reward email
    const referredUser = await client.query(
      'SELECT name FROM users WHERE id = $1',
      [subscribedUserId]
    );

    await sendReferralRewardEmail(
      referrer.referrer_email,
      referrer.referrer_name,
      referredUser.rows[0]?.name || 'A new user',
      rewardMonths
    );

    return {
      referrerId: referrer.user_id,
      discountPercentage,
      discountAmount,
      rewardMonths,
      newTier,
    };
  });
}

async function extendSubscription(userId: string, months: number) {
  // Get current subscription
  const subResult = await query(
    `SELECT * FROM subscriptions
     WHERE user_id = $1 AND status = 'active'
     ORDER BY created_at DESC
     LIMIT 1`,
    [userId]
  );

  if (subResult.rows.length === 0) {
    return; // No active subscription to extend
  }

  const subscription = subResult.rows[0];

  // Calculate new end date
  const currentEnd = new Date(subscription.current_period_end);
  const newEnd = new Date(currentEnd);
  newEnd.setMonth(newEnd.getMonth() + months);

  // Update local subscription
  await query(
    `UPDATE subscriptions
     SET current_period_end = $1, updated_at = NOW()
     WHERE id = $2`,
    [newEnd, subscription.id]
  );

  // If Stripe subscription exists, we can't directly modify it
  // Instead, we track free months and apply credit
  if (subscription.stripe_subscription_id && process.env.STRIPE_SECRET_KEY) {
    try {
      // Create a credit on the customer
      const monthlyValue = subscription.tier === 'family' ? 1658 : 833; // cents per month
      const creditAmount = monthlyValue * months;

      await stripe.customers.createBalanceTransaction(
        (await stripe.subscriptions.retrieve(subscription.stripe_subscription_id)).customer as string,
        {
          amount: -creditAmount, // negative = credit
          currency: 'usd',
          description: `Referral reward: ${months} month(s) free`,
        }
      );
    } catch (error) {
      console.error('Failed to apply Stripe credit:', error);
    }
  }
}

export async function getReferralStats(userId: string) {
  const result = await query(
    `SELECT ur.*,
            (SELECT COUNT(*) FROM referrals r WHERE r.referrer_id = ur.user_id AND r.status = 'clicked') as recent_clicks,
            (SELECT COUNT(*) FROM referrals r WHERE r.referrer_id = ur.user_id AND r.status = 'signed_up') as pending_signups
     FROM user_referrals ur
     WHERE ur.user_id = $1`,
    [userId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const profile = result.rows[0];
  const tierInfo = getTierInfo(profile.total_conversions);

  return {
    referralCode: profile.referral_code,
    currentTier: profile.current_tier,
    totalClicks: profile.total_clicks,
    totalSignups: profile.total_signups,
    totalConversions: profile.total_conversions,
    freeMonthsEarned: profile.free_months_earned,
    totalRewardsEarned: parseFloat(profile.total_rewards_earned),
    isAmbassador: profile.is_ambassador,
    tierInfo,
  };
}

export async function getReferralActivity(userId: string, limit: number = 10) {
  const result = await query(
    `SELECT r.*, u.name as referred_name
     FROM referrals r
     LEFT JOIN users u ON r.referred_user_id = u.id
     WHERE r.referrer_id = $1
     ORDER BY r.created_at DESC
     LIMIT $2`,
    [userId, limit]
  );

  return result.rows.map((row) => ({
    id: row.id,
    status: row.status,
    referredName: row.referred_name
      ? row.referred_name.charAt(0) + '***'
      : null,
    clickedAt: row.clicked_at,
    signedUpAt: row.signed_up_at,
    subscribedAt: row.subscribed_at,
    rewardMonths: row.reward_months,
    createdAt: row.created_at,
  }));
}

export async function createStripeCouponForReferral(discountPercentage: number) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return null;
  }

  try {
    const coupon = await stripe.coupons.create({
      percent_off: discountPercentage,
      duration: 'once',
      name: `Referral Discount ${discountPercentage}%`,
    });

    return coupon.id;
  } catch (error) {
    console.error('Failed to create Stripe coupon:', error);
    return null;
  }
}
