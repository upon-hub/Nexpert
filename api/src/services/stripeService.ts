import { query } from '../config/database.js';
import { stripe, STRIPE_PRODUCTS, TIER_LIMITS } from '../config/stripe.js';
import { sendSubscriptionConfirmationEmail } from './emailService.js';
import { processReferralConversion } from './referralService.js';
import Stripe from 'stripe';

export async function getOrCreateStripeCustomer(userId: string, email: string, name: string) {
  // Check if user already has a Stripe customer ID
  const userResult = await query(
    'SELECT stripe_customer_id FROM users WHERE id = $1',
    [userId]
  );

  if (userResult.rows[0]?.stripe_customer_id) {
    return userResult.rows[0].stripe_customer_id;
  }

  // Create new Stripe customer
  const customer = await stripe.customers.create({
    email,
    name,
    metadata: { userId },
  });

  // Save customer ID
  await query(
    'UPDATE users SET stripe_customer_id = $1, updated_at = NOW() WHERE id = $2',
    [customer.id, userId]
  );

  return customer.id;
}

export async function createCheckoutSession(
  userId: string,
  email: string,
  name: string,
  priceId: string,
  referralCode?: string,
  couponCode?: string
) {
  const customerId = await getOrCreateStripeCustomer(userId, email, name);

  const metadata: Stripe.MetadataParam = { userId };
  if (referralCode) {
    metadata.referralCode = referralCode;
  }

  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    mode: 'subscription',
    payment_method_types: ['card'],
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.FRONTEND_URL}/billing?success=true&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL}/pricing?canceled=true`,
    metadata,
    subscription_data: { metadata },
    allow_promotion_codes: !couponCode, // Disable if we're applying a specific coupon
  };

  // Apply coupon if provided
  if (couponCode) {
    try {
      // Try to find coupon in our database first
      const couponResult = await query(
        `SELECT stripe_coupon_id FROM coupons
         WHERE UPPER(code) = UPPER($1) AND is_active = true
         AND (valid_from IS NULL OR valid_from <= NOW())
         AND (valid_until IS NULL OR valid_until > NOW())
         AND (max_redemptions IS NULL OR current_redemptions < max_redemptions)`,
        [couponCode]
      );

      if (couponResult.rows.length > 0 && couponResult.rows[0].stripe_coupon_id) {
        sessionParams.discounts = [{ coupon: couponResult.rows[0].stripe_coupon_id }];
      }
    } catch (error) {
      console.error('Failed to apply coupon:', error);
    }
  }

  const session = await stripe.checkout.sessions.create(sessionParams);
  return session;
}

export async function createBillingPortalSession(userId: string) {
  const userResult = await query(
    'SELECT stripe_customer_id FROM users WHERE id = $1',
    [userId]
  );

  if (!userResult.rows[0]?.stripe_customer_id) {
    throw new Error('No Stripe customer found');
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: userResult.rows[0].stripe_customer_id,
    return_url: `${process.env.FRONTEND_URL}/billing`,
  });

  return session;
}

export async function handleWebhookEvent(event: Stripe.Event) {
  console.log('Processing webhook event:', event.type);

  switch (event.type) {
    case 'checkout.session.completed':
      await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
      break;

    case 'customer.subscription.created':
    case 'customer.subscription.updated':
      await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
      break;

    case 'customer.subscription.deleted':
      await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
      break;

    case 'invoice.payment_succeeded':
      await handlePaymentSucceeded(event.data.object as Stripe.Invoice);
      break;

    case 'invoice.payment_failed':
      await handlePaymentFailed(event.data.object as Stripe.Invoice);
      break;

    default:
      console.log('Unhandled event type:', event.type);
  }

  // Store webhook event
  await query(
    `INSERT INTO webhook_events (event_id, event_type, payload, processed, processed_at)
     VALUES ($1, $2, $3, true, NOW())
     ON CONFLICT (event_id) DO UPDATE SET processed = true, processed_at = NOW()`,
    [event.id, event.type, JSON.stringify(event.data.object)]
  );
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;
  const referralCode = session.metadata?.referralCode;

  if (!userId) {
    console.error('No userId in checkout session metadata');
    return;
  }

  // Get subscription details
  if (session.subscription) {
    const subscription = await stripe.subscriptions.retrieve(
      session.subscription as string
    );

    // Determine tier from price (monthly or yearly)
    const priceId = subscription.items.data[0]?.price.id;
    const familyPriceIds = [
      process.env.STRIPE_FAMILY_PRICE_ID,
      process.env.STRIPE_FAMILY_MONTHLY_PRICE_ID,
    ].filter(Boolean);
    let tier: 'premium' | 'family' = 'premium';
    if (familyPriceIds.includes(priceId)) {
      tier = 'family';
    }

    // Create/update subscription in database
    await query(
      `INSERT INTO subscriptions (user_id, tier, status, stripe_subscription_id, stripe_price_id, current_period_start, current_period_end)
       VALUES ($1, $2, $3, $4, $5, to_timestamp($6), to_timestamp($7))
       ON CONFLICT (user_id, status) WHERE status = 'active'
       DO UPDATE SET
         tier = $2,
         stripe_subscription_id = $4,
         stripe_price_id = $5,
         current_period_start = to_timestamp($6),
         current_period_end = to_timestamp($7),
         updated_at = NOW()`,
      [
        userId,
        tier,
        'active',
        subscription.id,
        priceId,
        subscription.current_period_start,
        subscription.current_period_end,
      ]
    );

    // Process referral if applicable
    if (referralCode) {
      const amountTotal = session.amount_total || 0;
      await processReferralConversion(referralCode, userId, amountTotal / 100);
    }

    // Send confirmation email
    const userResult = await query(
      'SELECT email, name FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length > 0) {
      const endDate = new Date(subscription.current_period_end * 1000);
      await sendSubscriptionConfirmationEmail(
        userResult.rows[0].email,
        userResult.rows[0].name,
        tier.charAt(0).toUpperCase() + tier.slice(1),
        endDate.toLocaleDateString()
      );
    }
  }
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const userId = subscription.metadata?.userId;
  if (!userId) return;

  const priceId = subscription.items.data[0]?.price.id;
  const familyPriceIds = [
    process.env.STRIPE_FAMILY_PRICE_ID,
    process.env.STRIPE_FAMILY_MONTHLY_PRICE_ID,
  ].filter(Boolean);
  let tier: 'premium' | 'family' = 'premium';
  if (familyPriceIds.includes(priceId)) {
    tier = 'family';
  }

  const status = subscription.status === 'active' ? 'active' :
    subscription.status === 'past_due' ? 'past_due' :
      subscription.status === 'canceled' ? 'cancelled' : 'expired';

  await query(
    `UPDATE subscriptions
     SET tier = $1,
         status = $2,
         current_period_start = to_timestamp($3),
         current_period_end = to_timestamp($4),
         cancel_at_period_end = $5,
         updated_at = NOW()
     WHERE user_id = $6 AND stripe_subscription_id = $7`,
    [
      tier,
      status,
      subscription.current_period_start,
      subscription.current_period_end,
      subscription.cancel_at_period_end,
      userId,
      subscription.id,
    ]
  );
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const userId = subscription.metadata?.userId;
  if (!userId) return;

  await query(
    `UPDATE subscriptions
     SET status = 'cancelled',
         canceled_at = NOW(),
         updated_at = NOW()
     WHERE user_id = $1 AND stripe_subscription_id = $2`,
    [userId, subscription.id]
  );
}

async function handlePaymentSucceeded(invoice: Stripe.Invoice) {
  // Log successful payment
  console.log('Payment succeeded for invoice:', invoice.id);
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  // Handle failed payment - could send notification
  console.log('Payment failed for invoice:', invoice.id);

  const subscription = invoice.subscription;
  if (subscription) {
    await query(
      `UPDATE subscriptions
       SET status = 'past_due',
           updated_at = NOW()
       WHERE stripe_subscription_id = $1`,
      [subscription]
    );
  }
}

export async function getSubscriptionStatus(userId: string) {
  const result = await query(
    `SELECT s.*, u.email
     FROM subscriptions s
     JOIN users u ON s.user_id = u.id
     WHERE s.user_id = $1 AND s.status IN ('active', 'past_due', 'trial')
     ORDER BY s.created_at DESC
     LIMIT 1`,
    [userId]
  );

  if (result.rows.length === 0) {
    return {
      tier: 'free' as const,
      status: 'active' as const,
      limits: TIER_LIMITS.free,
    };
  }

  const sub = result.rows[0];
  const tierConfig = sub.tier === 'family' ? TIER_LIMITS.family : TIER_LIMITS.premium;

  return {
    tier: sub.tier,
    status: sub.status,
    currentPeriodStart: sub.current_period_start,
    currentPeriodEnd: sub.current_period_end,
    cancelAtPeriodEnd: sub.cancel_at_period_end,
    limits: tierConfig,
  };
}

export async function cancelSubscription(userId: string, atPeriodEnd: boolean = true) {
  const result = await query(
    `SELECT stripe_subscription_id FROM subscriptions
     WHERE user_id = $1 AND status = 'active'`,
    [userId]
  );

  if (result.rows.length === 0 || !result.rows[0].stripe_subscription_id) {
    throw new Error('No active subscription found');
  }

  const subscriptionId = result.rows[0].stripe_subscription_id;

  if (atPeriodEnd) {
    await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    });

    await query(
      `UPDATE subscriptions
       SET cancel_at_period_end = true, updated_at = NOW()
       WHERE user_id = $1 AND stripe_subscription_id = $2`,
      [userId, subscriptionId]
    );
  } else {
    await stripe.subscriptions.cancel(subscriptionId);

    await query(
      `UPDATE subscriptions
       SET status = 'cancelled', canceled_at = NOW(), updated_at = NOW()
       WHERE user_id = $1 AND stripe_subscription_id = $2`,
      [userId, subscriptionId]
    );
  }

  return { success: true };
}
