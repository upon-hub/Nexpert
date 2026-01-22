// PayPal Configuration for Nexpert.app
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
      brand_name: 'Nexpert.app',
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
      brand_name: 'Nexpert.app',
      return_url: `${process.env.FRONTEND_URL}/checkout/success?provider=paypal&type=subscription`,
      cancel_url: `${process.env.FRONTEND_URL}/checkout/cancel?provider=paypal`,
    },
  };
}

// Verify PayPal Webhook Signature
export function verifyPayPalWebhook(
  headers: Record<string, string>,
  body: string,
  webhookId: string
): boolean {
  // PayPal webhook verification requires specific headers
  // This is a placeholder - actual implementation would use PayPal's verification API
  const transmissionId = headers['paypal-transmission-id'];
  const transmissionTime = headers['paypal-transmission-time'];
  const certUrl = headers['paypal-cert-url'];
  const authAlgo = headers['paypal-auth-algo'];
  const transmissionSig = headers['paypal-transmission-sig'];

  if (!transmissionId || !transmissionTime || !certUrl || !authAlgo || !transmissionSig) {
    return false;
  }

  // In production, you would verify the signature using PayPal's verification endpoint
  // For now, we'll assume it's valid if all required headers are present
  // TODO: Implement proper PayPal webhook signature verification
  return true;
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
