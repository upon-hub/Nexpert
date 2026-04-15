// PayPal Configuration for nexpert.co.nz
import paypal from '@paypal/checkout-server-sdk';

// PayPal Environment Configuration
const environment = process.env.NODE_ENV === 'production'
  ? new paypal.core.LiveEnvironment(
      process.env.PAYPAL_CLIENT_ID!,
      process.env.PAYPAL_CLIENT_SECRET!
    )
  : new paypal.core.SandboxEnvironment(
      process.env.PAYPAL_CLIENT_ID!,
      process.env.PAYPAL_CLIENT_SECRET!
    );

// PayPal HTTP Client
export const paypalClient = new paypal.core.PayPalHttpClient(environment);

// Product Configuration (matching Stripe products)
export const PAYPAL_PRODUCTS = {
  PREMIUM_YEARLY: {
    name: 'Nexpert Premium Yearly',
    description: 'Premium subscription with unlimited AI requests, strategic planning, and more.',
    price: '99.99',
    currency: 'USD',
    interval: 'YEAR',
    planId: process.env.PAYPAL_PREMIUM_PLAN_ID || '',
  },
  FAMILY_YEARLY: {
    name: 'Nexpert Family Yearly',
    description: 'Family subscription with unlimited profiles and all premium features.',
    price: '199.00',
    currency: 'USD',
    interval: 'YEAR',
    planId: process.env.PAYPAL_FAMILY_PLAN_ID || '',
  },
};

// Helper function to get PayPal product by tier
export function getPayPalProductByTier(tier: 'premium' | 'family') {
  return tier === 'premium'
    ? PAYPAL_PRODUCTS.PREMIUM_YEARLY
    : PAYPAL_PRODUCTS.FAMILY_YEARLY;
}

// Create PayPal Order for one-time payment
export async function createPayPalOrder(
  tier: 'premium' | 'family',
  userId: string,
  referralCode?: string
) {
  const product = getPayPalProductByTier(tier);

  const request = new paypal.orders.OrdersCreateRequest();
  request.prefer('return=representation');
  request.requestBody({
    intent: 'CAPTURE',
    purchase_units: [
      {
        reference_id: `${userId}_${tier}_${Date.now()}`,
        description: product.description,
        custom_id: JSON.stringify({ userId, tier, referralCode }),
        amount: {
          currency_code: product.currency,
          value: product.price,
        },
      },
    ],
    application_context: {
      brand_name: 'nexpert.co.nz',
      landing_page: 'BILLING',
      user_action: 'PAY_NOW',
      return_url: `${process.env.FRONTEND_URL}/checkout/success?provider=paypal`,
      cancel_url: `${process.env.FRONTEND_URL}/checkout/cancel?provider=paypal`,
    },
  });

  const response = await paypalClient.execute(request);
  return response.result;
}

// Capture PayPal Order (after user approves)
export async function capturePayPalOrder(orderId: string) {
  const request = new paypal.orders.OrdersCaptureRequest(orderId);
  request.requestBody({});

  const response = await paypalClient.execute(request);
  return response.result;
}

// Get PayPal Order Details
export async function getPayPalOrderDetails(orderId: string) {
  const request = new paypal.orders.OrdersGetRequest(orderId);
  const response = await paypalClient.execute(request);
  return response.result;
}

// Create PayPal Subscription
export async function createPayPalSubscription(
  tier: 'premium' | 'family',
  userId: string,
  referralCode?: string
) {
  const product = getPayPalProductByTier(tier);

  if (!product.planId) {
    throw new Error(`PayPal plan ID not configured for ${tier} tier`);
  }

  // Note: PayPal subscription creation requires the Subscriptions API
  // which has a different structure. For now, we'll return the plan info
  // and let the frontend handle subscription creation via PayPal buttons
  return {
    planId: product.planId,
    customId: JSON.stringify({ userId, tier, referralCode }),
    applicationContext: {
      brand_name: 'nexpert.co.nz',
      return_url: `${process.env.FRONTEND_URL}/checkout/success?provider=paypal&type=subscription`,
      cancel_url: `${process.env.FRONTEND_URL}/checkout/cancel?provider=paypal`,
    },
  };
}

const PAYPAL_BASE = process.env.NODE_ENV === 'production'
  ? 'https://api-m.paypal.com'
  : 'https://api-m.sandbox.paypal.com';

async function getPayPalAccessToken(): Promise<string> {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  if (!clientId || !secret) {
    throw new Error('PayPal client credentials not configured');
  }
  const auth = Buffer.from(`${clientId}:${secret}`).toString('base64');
  const res = await fetch(`${PAYPAL_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) {
    throw new Error(`PayPal OAuth failed: ${res.status}`);
  }
  const data = await res.json() as { access_token: string };
  return data.access_token;
}

/** Verify PayPal webhook signature via PayPal REST API. Use raw request body string. */
export async function verifyPayPalWebhook(
  headers: Record<string, string>,
  rawBody: string,
  webhookId: string
): Promise<boolean> {
  const transmissionId = headers['paypal-transmission-id'];
  const transmissionTime = headers['paypal-transmission-time'];
  const certUrl = headers['paypal-cert-url'];
  const authAlgo = headers['paypal-auth-algo'];
  const transmissionSig = headers['paypal-transmission-sig'];

  if (!transmissionId || !transmissionTime || !certUrl || !authAlgo || !transmissionSig || !webhookId) {
    return false;
  }

  try {
    const token = await getPayPalAccessToken();
    const webhookEvent = rawBody ? JSON.parse(rawBody) : {};
    const res = await fetch(`${PAYPAL_BASE}/v1/notifications/verify-webhook-signature`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        transmission_id: transmissionId,
        transmission_time: transmissionTime,
        cert_url: certUrl,
        auth_algo: authAlgo,
        transmission_sig: transmissionSig,
        webhook_id: webhookId,
        webhook_event: webhookEvent,
      }),
    });
    if (!res.ok) return false;
    const data = await res.json() as { verification_status?: string };
    return data.verification_status === 'SUCCESS';
  } catch {
    return false;
  }
}

export default {
  client: paypalClient,
  products: PAYPAL_PRODUCTS,
  createOrder: createPayPalOrder,
  captureOrder: capturePayPalOrder,
  getOrderDetails: getPayPalOrderDetails,
  createSubscription: createPayPalSubscription,
  verifyWebhook: verifyPayPalWebhook,
};
