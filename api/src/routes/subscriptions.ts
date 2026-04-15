import { Router, Request, Response } from 'express';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { stripe, STRIPE_PRODUCTS } from '../config/stripe.js';
import {
  createCheckoutSession,
  createBillingPortalSession,
  getSubscriptionStatus,
  cancelSubscription,
  handleWebhookEvent,
} from '../services/stripeService.js';
import { query } from '../config/database.js';

export const subscriptionsRouter = Router();

// Get subscription plans/products
subscriptionsRouter.get('/plans', (req: Request, res: Response) => {
  try {
  res.json({
    plans: [
      {
        id: 'free',
        name: 'Free',
        price: 0,
        interval: 'forever',
        features: [
          '1 student profile',
          'University browser (all 16 universities)',
          'RIASEC + Tahatū assessments',
          '5 AI requests/day (trial)',
          '7-day profile history',
          'Basic planning tools',
        ],
      },
      {
        id: 'premium_monthly',
        name: 'Premium Monthly',
        price: STRIPE_PRODUCTS.PREMIUM_MONTHLY.price / 100,
        interval: 'month',
        priceId: STRIPE_PRODUCTS.PREMIUM_MONTHLY.priceId,
        features: STRIPE_PRODUCTS.PREMIUM_MONTHLY.features,
      },
      {
        id: 'premium',
        name: 'Premium Yearly',
        price: STRIPE_PRODUCTS.PREMIUM_YEARLY.price / 100,
        interval: 'year',
        priceId: STRIPE_PRODUCTS.PREMIUM_YEARLY.priceId,
        features: STRIPE_PRODUCTS.PREMIUM_YEARLY.features,
        popular: true,
      },
      {
        id: 'family_monthly',
        name: 'Family Monthly',
        price: STRIPE_PRODUCTS.FAMILY_MONTHLY.price / 100,
        interval: 'month',
        priceId: STRIPE_PRODUCTS.FAMILY_MONTHLY.priceId,
        features: STRIPE_PRODUCTS.FAMILY_MONTHLY.features,
      },
      {
        id: 'family',
        name: 'Family Yearly',
        price: STRIPE_PRODUCTS.FAMILY_YEARLY.price / 100,
        interval: 'year',
        priceId: STRIPE_PRODUCTS.FAMILY_YEARLY.priceId,
        features: STRIPE_PRODUCTS.FAMILY_YEARLY.features,
      },
    ],
  });
  } catch (error) {
    console.error('Get plans error:', error);
    res.status(500).json({ error: 'Failed to get subscription plans' });
  }
});

// Get current subscription status
subscriptionsRouter.get('/status', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const status = await getSubscriptionStatus(req.user!.id);
    res.json(status);
  } catch (error) {
    console.error('Get subscription status error:', error);
    res.status(500).json({ error: 'Failed to get subscription status' });
  }
});

// Create checkout session
subscriptionsRouter.post('/checkout', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { planId, referralCode, couponCode } = req.body;

    // Get price ID based on plan
    let priceId: string;
    if (planId === 'premium' || planId === 'premium_yearly') {
      priceId = STRIPE_PRODUCTS.PREMIUM_YEARLY.priceId;
    } else if (planId === 'premium_monthly') {
      priceId = STRIPE_PRODUCTS.PREMIUM_MONTHLY.priceId;
    } else if (planId === 'family' || planId === 'family_yearly') {
      priceId = STRIPE_PRODUCTS.FAMILY_YEARLY.priceId;
    } else if (planId === 'family_monthly') {
      priceId = STRIPE_PRODUCTS.FAMILY_MONTHLY.priceId;
    } else {
      return res.status(400).json({ error: 'Invalid plan ID' });
    }

    if (!priceId) {
      return res.status(500).json({ error: 'Stripe not configured' });
    }

    const session = await createCheckoutSession(
      req.user!.id,
      req.user!.email,
      req.user!.name,
      priceId,
      referralCode,
      couponCode
    );

    res.json({ sessionId: session.id, url: session.url });
  } catch (error) {
    console.error('Create checkout error:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// Create billing portal session
subscriptionsRouter.post('/billing-portal', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const session = await createBillingPortalSession(req.user!.id);
    res.json({ url: session.url });
  } catch (error) {
    console.error('Create billing portal error:', error);
    res.status(500).json({ error: 'Failed to create billing portal session' });
  }
});

// Cancel subscription
subscriptionsRouter.post('/cancel', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { immediate } = req.body;
    const result = await cancelSubscription(req.user!.id, !immediate);
    res.json(result);
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ error: 'Failed to cancel subscription' });
  }
});

// Stripe webhook handler
subscriptionsRouter.post('/webhook', async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'];

  if (!sig || !process.env.STRIPE_WEBHOOK_SECRET) {
    return res.status(400).json({ error: 'Missing signature or webhook secret' });
  }

  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );

    await handleWebhookEvent(event);

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).json({ error: 'Webhook verification failed' });
  }
});

// Get subscription history
subscriptionsRouter.get('/history', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const result = await query(
      `SELECT id, tier, status, current_period_start, current_period_end, canceled_at, created_at
       FROM subscriptions
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user!.id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get subscription history error:', error);
    res.status(500).json({ error: 'Failed to get subscription history' });
  }
});

// Get invoices
subscriptionsRouter.get('/invoices', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    // Get Stripe customer ID
    const userResult = await query(
      'SELECT stripe_customer_id FROM users WHERE id = $1',
      [req.user!.id]
    );

    if (!userResult.rows[0]?.stripe_customer_id) {
      return res.json([]);
    }

    const invoices = await stripe.invoices.list({
      customer: userResult.rows[0].stripe_customer_id,
      limit: 10,
    });

    res.json(
      invoices.data.map((invoice) => ({
        id: invoice.id,
        number: invoice.number,
        amount: invoice.amount_paid / 100,
        currency: invoice.currency,
        status: invoice.status,
        date: new Date(invoice.created * 1000).toISOString(),
        pdfUrl: invoice.invoice_pdf,
        hostedUrl: invoice.hosted_invoice_url,
      }))
    );
  } catch (error) {
    console.error('Get invoices error:', error);
    res.status(500).json({ error: 'Failed to get invoices' });
  }
});
