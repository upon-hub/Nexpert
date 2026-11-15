import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('Warning: STRIPE_SECRET_KEY not set. Stripe features will not work.');
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
  typescript: true,
});

// Product and Price configuration
// Pricing aligned for low-frequency use (1-2x/year: report cards, term changes)
export const STRIPE_PRODUCTS = {
  PREMIUM_MONTHLY: {
    name: 'Nexpert Premium Monthly',
    price: 999, // $9.99 in cents
    interval: 'month' as const,
    priceId: process.env.STRIPE_PREMIUM_MONTHLY_PRICE_ID || '',
    features: [
      '5 student profiles',
      'AI counselor chatbot',
      'Strategic plan generation',
      'Assessment-based recommendations',
      'Export to PDF',
      '1-year profile history',
      'Email support',
    ],
  },
  PREMIUM_YEARLY: {
    name: 'Nexpert Premium Yearly',
    price: 7999, // $79.99 in cents (save ~33% vs monthly)
    interval: 'year' as const,
    priceId: process.env.STRIPE_PREMIUM_PRICE_ID || '',
    features: [
      '5 student profiles',
      'AI counselor chatbot',
      'Strategic plan generation',
      'Assessment-based recommendations',
      'Export to PDF',
      '1-year profile history',
      'Email support',
    ],
  },
  FAMILY_MONTHLY: {
    name: 'Nexpert Family Monthly',
    price: 1499, // $14.99 in cents
    interval: 'month' as const,
    priceId: process.env.STRIPE_FAMILY_MONTHLY_PRICE_ID || '',
    features: [
      'Unlimited student profiles',
      'All Premium features',
      'Multi-parent access (2 parents)',
      'Family dashboard view',
      'Priority support',
      'Early access to new features',
    ],
  },
  FAMILY_YEARLY: {
    name: 'Nexpert Family Yearly',
    price: 11999, // $119.99 in cents (save ~33% vs monthly)
    interval: 'year' as const,
    priceId: process.env.STRIPE_FAMILY_PRICE_ID || '',
    features: [
      'Unlimited student profiles',
      'All Premium features',
      'Multi-parent access (2 parents)',
      'Family dashboard view',
      'Priority support',
      'Early access to new features',
    ],
  },
};

// Subscription tier limits
export const TIER_LIMITS = {
  free: {
    maxProfiles: 1,
    aiRequestsPerDay: 5,
    aiRequestsLifetime: 5, // a few free AI usages total, then upgrade
    historyDays: 7,
  },
  premium: {
    maxProfiles: 5,
    aiRequestsPerDay: 100,
    historyDays: 365,
  },
  family: {
    maxProfiles: -1, // unlimited
    aiRequestsPerDay: 100,
    historyDays: 365,
    maxParents: 2,
  },
};

// Create Stripe checkout session
export async function createCheckoutSession(
  userId: string,
  userEmail: string,
  priceId: string,
  referralCode?: string,
  couponId?: string
) {
  const metadata: Stripe.MetadataParam = {
    userId,
  };

  if (referralCode) {
    metadata.referralCode = referralCode;
  }

  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    mode: 'subscription',
    payment_method_types: ['card'],
    customer_email: userEmail,
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: `${process.env.FRONTEND_URL}/billing?success=true&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL}/pricing?canceled=true`,
    metadata,
    subscription_data: {
      metadata,
    },
  };

  if (couponId) {
    sessionParams.discounts = [{ coupon: couponId }];
  }

  return stripe.checkout.sessions.create(sessionParams);
}

// Create Stripe billing portal session
export async function createBillingPortalSession(customerId: string) {
  return stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.FRONTEND_URL}/billing`,
  });
}
