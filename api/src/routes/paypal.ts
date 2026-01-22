// PayPal Payment Routes for Nexpert.app
import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { pool } from '../config/database.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';
import paypalConfig, {
  createPayPalOrder,
  capturePayPalOrder,
  getPayPalOrderDetails,
  createPayPalSubscription,
  verifyPayPalWebhook,
} from '../config/paypal.js';
import { emailService } from '../services/emailService.js';
import { processReferralConversion } from '../services/referralService.js';

const router = Router();

// Validation schemas
const createOrderSchema = z.object({
  tier: z.enum(['premium', 'family']),
  referralCode: z.string().optional(),
  couponCode: z.string().optional(),
});

const captureOrderSchema = z.object({
  orderId: z.string().min(1),
});

// Create PayPal Order (one-time payment)
router.post('/create-order', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { tier, referralCode, couponCode } = createOrderSchema.parse(req.body);
    const userId = req.user!.id;

    // Check if user already has an active subscription
    const existingSubscription = await pool.query(
      `SELECT * FROM subscriptions
       WHERE user_id = $1 AND status = 'active'`,
      [userId]
    );

    if (existingSubscription.rows.length > 0) {
      return res.status(400).json({
        error: 'You already have an active subscription',
      });
    }

    // Create PayPal order
    const order = await createPayPalOrder(tier, userId, referralCode);

    // Store pending order in database
    await pool.query(
      `INSERT INTO webhook_events (event_type, payload, processed)
       VALUES ($1, $2, false)`,
      [
        'paypal.order.created',
        JSON.stringify({
          orderId: order.id,
          userId,
          tier,
          referralCode,
          couponCode,
        }),
      ]
    );

    res.json({
      orderId: order.id,
      status: order.status,
      links: order.links,
    });
  } catch (error) {
    console.error('PayPal create order error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to create PayPal order' });
  }
});

// Capture PayPal Order (after user approves)
router.post('/capture-order', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { orderId } = captureOrderSchema.parse(req.body);
    const userId = req.user!.id;

    // Capture the order
    const captureResult = await capturePayPalOrder(orderId);

    if (captureResult.status !== 'COMPLETED') {
      return res.status(400).json({
        error: 'Payment not completed',
        status: captureResult.status,
      });
    }

    // Extract custom data from the order
    const purchaseUnit = captureResult.purchase_units[0];
    const customData = JSON.parse(purchaseUnit.custom_id || '{}');
    const tier = customData.tier || 'premium';
    const referralCode = customData.referralCode;

    // Calculate subscription end date (1 year from now)
    const startDate = new Date();
    const endDate = new Date();
    endDate.setFullYear(endDate.getFullYear() + 1);

    // Get capture details
    const capture = purchaseUnit.payments?.captures?.[0];
    const amount = capture?.amount?.value || '0';

    // Create subscription record
    const subscriptionResult = await pool.query(
      `INSERT INTO subscriptions (
        user_id, tier, status, payment_provider,
        provider_subscription_id, provider_customer_id,
        current_period_start, current_period_end,
        amount_paid, currency
      ) VALUES ($1, $2, 'active', 'paypal', $3, $4, $5, $6, $7, 'USD')
      RETURNING *`,
      [
        userId,
        tier,
        orderId,
        captureResult.payer?.payer_id || null,
        startDate,
        endDate,
        parseFloat(amount),
      ]
    );

    // Update user's subscription tier
    await pool.query(
      `UPDATE users SET subscription_tier = $1 WHERE id = $2`,
      [tier, userId]
    );

    // Process referral if applicable
    if (referralCode) {
      try {
        await processReferralConversion(referralCode, userId, parseFloat(amount));
      } catch (refError) {
        console.error('Referral processing error:', refError);
        // Don't fail the subscription for referral errors
      }
    }

    // Get user email for confirmation
    const userResult = await pool.query(
      `SELECT email, name FROM users WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length > 0) {
      const user = userResult.rows[0];
      // Send confirmation email
      await emailService.sendSubscriptionConfirmation(
        user.email,
        user.name,
        tier,
        endDate.toISOString()
      );
    }

    res.json({
      success: true,
      subscription: subscriptionResult.rows[0],
      message: 'Subscription activated successfully',
    });
  } catch (error) {
    console.error('PayPal capture order error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to capture PayPal order' });
  }
});

// Get PayPal Order Status
router.get('/order/:orderId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { orderId } = req.params;

    const orderDetails = await getPayPalOrderDetails(orderId);

    res.json({
      orderId: orderDetails.id,
      status: orderDetails.status,
      createTime: orderDetails.create_time,
      updateTime: orderDetails.update_time,
    });
  } catch (error) {
    console.error('PayPal get order error:', error);
    res.status(500).json({ error: 'Failed to get order details' });
  }
});

// Create PayPal Subscription
router.post('/create-subscription', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { tier, referralCode } = createOrderSchema.parse(req.body);
    const userId = req.user!.id;

    // Check if user already has an active subscription
    const existingSubscription = await pool.query(
      `SELECT * FROM subscriptions
       WHERE user_id = $1 AND status = 'active'`,
      [userId]
    );

    if (existingSubscription.rows.length > 0) {
      return res.status(400).json({
        error: 'You already have an active subscription',
      });
    }

    // Get subscription plan details
    const subscriptionData = await createPayPalSubscription(tier, userId, referralCode);

    res.json({
      planId: subscriptionData.planId,
      customId: subscriptionData.customId,
      applicationContext: subscriptionData.applicationContext,
    });
  } catch (error) {
    console.error('PayPal create subscription error:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to create PayPal subscription' });
  }
});

// PayPal Webhook Handler
router.post('/webhook', async (req: Request, res: Response) => {
  try {
    const webhookId = process.env.PAYPAL_WEBHOOK_ID;

    if (!webhookId) {
      console.error('PayPal webhook ID not configured');
      return res.status(500).json({ error: 'Webhook not configured' });
    }

    // Verify webhook signature
    const isValid = verifyPayPalWebhook(
      req.headers as Record<string, string>,
      JSON.stringify(req.body),
      webhookId
    );

    if (!isValid) {
      console.error('Invalid PayPal webhook signature');
      return res.status(401).json({ error: 'Invalid signature' });
    }

    const event = req.body;
    const eventType = event.event_type;

    // Store webhook event
    await pool.query(
      `INSERT INTO webhook_events (event_type, payload, processed)
       VALUES ($1, $2, false)`,
      [eventType, JSON.stringify(event)]
    );

    // Handle different event types
    switch (eventType) {
      case 'BILLING.SUBSCRIPTION.CREATED':
        await handleSubscriptionCreated(event);
        break;

      case 'BILLING.SUBSCRIPTION.ACTIVATED':
        await handleSubscriptionActivated(event);
        break;

      case 'BILLING.SUBSCRIPTION.CANCELLED':
        await handleSubscriptionCancelled(event);
        break;

      case 'BILLING.SUBSCRIPTION.EXPIRED':
        await handleSubscriptionExpired(event);
        break;

      case 'BILLING.SUBSCRIPTION.SUSPENDED':
        await handleSubscriptionSuspended(event);
        break;

      case 'PAYMENT.SALE.COMPLETED':
        await handlePaymentCompleted(event);
        break;

      case 'PAYMENT.SALE.REFUNDED':
        await handlePaymentRefunded(event);
        break;

      default:
        console.log(`Unhandled PayPal webhook event: ${eventType}`);
    }

    // Mark event as processed
    await pool.query(
      `UPDATE webhook_events SET processed = true WHERE payload->>'id' = $1`,
      [event.id]
    );

    res.json({ received: true });
  } catch (error) {
    console.error('PayPal webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// Webhook Event Handlers
async function handleSubscriptionCreated(event: any) {
  const subscription = event.resource;
  const customId = subscription.custom_id;

  if (!customId) return;

  try {
    const customData = JSON.parse(customId);
    const { userId, tier, referralCode } = customData;

    // Create pending subscription record
    await pool.query(
      `INSERT INTO subscriptions (
        user_id, tier, status, payment_provider,
        provider_subscription_id, provider_customer_id
      ) VALUES ($1, $2, 'pending', 'paypal', $3, $4)
      ON CONFLICT (user_id) DO UPDATE SET
        tier = $2,
        status = 'pending',
        provider_subscription_id = $3`,
      [userId, tier, subscription.id, subscription.subscriber?.payer_id]
    );
  } catch (error) {
    console.error('Error handling subscription created:', error);
  }
}

async function handleSubscriptionActivated(event: any) {
  const subscription = event.resource;
  const customId = subscription.custom_id;

  if (!customId) return;

  try {
    const customData = JSON.parse(customId);
    const { userId, tier, referralCode } = customData;

    const startDate = new Date(subscription.start_time);
    const endDate = new Date(subscription.billing_info?.next_billing_time || startDate);

    // Activate subscription
    await pool.query(
      `UPDATE subscriptions SET
        status = 'active',
        current_period_start = $1,
        current_period_end = $2
      WHERE provider_subscription_id = $3`,
      [startDate, endDate, subscription.id]
    );

    // Update user tier
    await pool.query(
      `UPDATE users SET subscription_tier = $1 WHERE id = $2`,
      [tier, userId]
    );

    // Process referral
    if (referralCode) {
      const amount = parseFloat(subscription.billing_info?.last_payment?.amount?.value || '0');
      await processReferralConversion(referralCode, userId, amount);
    }

    // Send confirmation email
    const userResult = await pool.query(
      `SELECT email, name FROM users WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length > 0) {
      const user = userResult.rows[0];
      await emailService.sendSubscriptionConfirmation(
        user.email,
        user.name,
        tier,
        endDate.toISOString()
      );
    }
  } catch (error) {
    console.error('Error handling subscription activated:', error);
  }
}

async function handleSubscriptionCancelled(event: any) {
  const subscription = event.resource;

  try {
    // Update subscription status
    await pool.query(
      `UPDATE subscriptions SET
        status = 'cancelled',
        cancelled_at = NOW()
      WHERE provider_subscription_id = $1
      RETURNING user_id`,
      [subscription.id]
    );
  } catch (error) {
    console.error('Error handling subscription cancelled:', error);
  }
}

async function handleSubscriptionExpired(event: any) {
  const subscription = event.resource;

  try {
    // Update subscription and user tier
    const result = await pool.query(
      `UPDATE subscriptions SET status = 'expired'
       WHERE provider_subscription_id = $1
       RETURNING user_id`,
      [subscription.id]
    );

    if (result.rows.length > 0) {
      await pool.query(
        `UPDATE users SET subscription_tier = 'free' WHERE id = $1`,
        [result.rows[0].user_id]
      );
    }
  } catch (error) {
    console.error('Error handling subscription expired:', error);
  }
}

async function handleSubscriptionSuspended(event: any) {
  const subscription = event.resource;

  try {
    await pool.query(
      `UPDATE subscriptions SET status = 'past_due'
       WHERE provider_subscription_id = $1`,
      [subscription.id]
    );
  } catch (error) {
    console.error('Error handling subscription suspended:', error);
  }
}

async function handlePaymentCompleted(event: any) {
  const sale = event.resource;

  try {
    // Log successful payment
    console.log(`PayPal payment completed: ${sale.id}, amount: ${sale.amount?.total}`);

    // Update subscription if this is a renewal
    if (sale.billing_agreement_id) {
      const endDate = new Date();
      endDate.setFullYear(endDate.getFullYear() + 1);

      await pool.query(
        `UPDATE subscriptions SET
          current_period_end = $1,
          amount_paid = amount_paid + $2
        WHERE provider_subscription_id = $3`,
        [endDate, parseFloat(sale.amount?.total || '0'), sale.billing_agreement_id]
      );
    }
  } catch (error) {
    console.error('Error handling payment completed:', error);
  }
}

async function handlePaymentRefunded(event: any) {
  const sale = event.resource;

  try {
    console.log(`PayPal payment refunded: ${sale.id}`);
    // Log refund, potentially cancel subscription
  } catch (error) {
    console.error('Error handling payment refunded:', error);
  }
}

// Get PayPal Client ID (for frontend)
router.get('/client-id', (req: Request, res: Response) => {
  res.json({
    clientId: process.env.PAYPAL_CLIENT_ID,
  });
});

export default router;
