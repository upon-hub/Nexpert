import React, { useState, useEffect } from 'react';
import { Check, Sparkles, Users, Loader2, Tag, X, CreditCard, Building2 } from 'lucide-react';
import { subscriptionsApi, couponsApi, paypalApi } from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import type { SubscriptionPlan, CouponValidation } from '../../types';
import { formatPrice } from '../../utils/currency';

interface PricingPageProps {
  onClose?: () => void;
  referralCode?: string;
  referralDiscount?: number;
}

type PaymentMethod = 'stripe' | 'paypal';

export function PricingPage({ onClose, referralCode, referralDiscount }: PricingPageProps) {
  const { user, isAuthenticated } = useAuth();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponValidation, setCouponValidation] = useState<CouponValidation | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('stripe');
  const [paypalClientId, setPaypalClientId] = useState<string | null>(null);

  useEffect(() => {
    loadPlans();
    loadPaypalClientId();
  }, []);

  const loadPlans = async () => {
    try {
      const data = await subscriptionsApi.getPlans();
      setPlans(data.plans);
    } catch (error) {
      console.error('Failed to load plans:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPaypalClientId = async () => {
    try {
      const data = await paypalApi.getClientId();
      setPaypalClientId(data.clientId);
    } catch (error) {
      console.error('Failed to load PayPal client ID:', error);
    }
  };

  const validateCoupon = async () => {
    if (!couponCode.trim()) return;

    setCouponError(null);
    try {
      const validation = await couponsApi.validate(couponCode);
      setCouponValidation(validation);
    } catch (error: any) {
      setCouponError(error.message || 'Invalid coupon code');
      setCouponValidation(null);
    }
  };

  const clearCoupon = () => {
    setCouponCode('');
    setCouponValidation(null);
    setCouponError(null);
  };

  const handleStripeCheckout = async (planId: string) => {
    if (!isAuthenticated) {
      window.location.href = '/register';
      return;
    }

    setCheckoutLoading(planId);
    try {
      const response = await subscriptionsApi.createCheckout(
        planId,
        referralCode,
        couponValidation?.code
      );
      window.location.href = response.url;
    } catch (error) {
      console.error('Stripe checkout error:', error);
      setCheckoutLoading(null);
    }
  };

  const handlePayPalCheckout = async (planId: string) => {
    if (!isAuthenticated) {
      window.location.href = '/register';
      return;
    }

    setCheckoutLoading(planId);
    try {
      const tier = (planId === 'premium' || planId === 'premium_monthly') ? 'premium' : 'family';
      const response = await paypalApi.createOrder(tier, referralCode, couponValidation?.code);

      // Find the approval URL from PayPal response
      const approveUrl = response.links?.find((link: any) => link.rel === 'approve')?.href;

      if (approveUrl) {
        window.location.href = approveUrl;
      } else {
        console.error('No PayPal approval URL found');
        setCheckoutLoading(null);
      }
    } catch (error) {
      console.error('PayPal checkout error:', error);
      setCheckoutLoading(null);
    }
  };

  const handleCheckout = async (planId: string) => {
    if (paymentMethod === 'stripe') {
      await handleStripeCheckout(planId);
    } else {
      await handlePayPalCheckout(planId);
    }
  };

  const calculatePrice = (basePrice: number) => {
    let discount = 0;
    if (referralDiscount) discount = referralDiscount;
    if (couponValidation?.discountType === 'percentage') {
      discount = Math.max(discount, couponValidation.discountValue);
    }

    if (discount > 0) {
      return (basePrice * (100 - discount)) / 100;
    }

    if (couponValidation?.discountType === 'fixed') {
      return Math.max(0, basePrice - couponValidation.discountValue / 100);
    }

    return basePrice;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-lg font-medium text-gray-900 mb-4">
          Choose Your Plan
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Unlock the full potential of Nexpert with our premium plans
        </p>

        {/* Referral Discount Banner */}
        {referralDiscount && (
          <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-full">
            <Tag className="w-4 h-4" />
            <span className="font-medium">{referralDiscount}% referral discount applied!</span>
          </div>
        )}
      </div>

      {/* Payment Method Selector */}
      <div className="max-w-md mx-auto mb-4">
        <p className="text-sm font-medium text-gray-700 mb-3 text-center">Select Payment Method</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setPaymentMethod('stripe')}
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition-all ${
              paymentMethod === 'stripe'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
            }`}
          >
            <CreditCard className="w-5 h-5" />
            <span className="font-medium">Card (Stripe)</span>
          </button>
          <button
            onClick={() => setPaymentMethod('paypal')}
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition-all ${
              paymentMethod === 'paypal'
                ? 'border-blue-600 bg-blue-50 text-blue-700'
                : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
            }`}
          >
            <PayPalIcon className="w-5 h-5" />
            <span className="font-medium">PayPal</span>
          </button>
        </div>
      </div>

      {/* Coupon Input */}
      <div className="max-w-md mx-auto mb-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Enter coupon code"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              disabled={!!couponValidation}
            />
            {couponValidation && (
              <button
                onClick={clearCoupon}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          {!couponValidation && (
            <button
              onClick={validateCoupon}
              className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
            >
              Apply
            </button>
          )}
        </div>
        {couponError && (
          <p className="mt-2 text-sm text-red-600">{couponError}</p>
        )}
        {couponValidation && (
          <p className="mt-2 text-sm text-green-600 flex items-center gap-1">
            <Check className="w-4 h-4" />
            {couponValidation.discountDisplay} discount applied!
          </p>
        )}
      </div>

      {/* Plans Grid - Free, Premium (Monthly/Yearly), Family (Monthly/Yearly) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {plans.map((plan) => {
          const isPopular = plan.popular;
          const isFree = plan.id === 'free';
          const finalPrice = isFree ? 0 : calculatePrice(plan.price);
          const hasDiscount = finalPrice < plan.price;

          return (
            <div
              key={plan.id}
              className={`relative bg-white rounded-2xl border-2 p-6 transition-all ${
                isPopular
                  ? 'border-indigo-600 shadow-sm scale-105'
                  : 'border-gray-200 hover:border-indigo-300 hover:shadow-sm'
              }`}
            >
              {isPopular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 px-4 py-1 bg-indigo-600 text-white text-sm font-medium rounded-full">
                    <Sparkles className="w-4 h-4" />
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <div className={`inline-flex p-3 rounded-xl mb-4 ${
                  plan.id === 'family' || plan.id === 'family_monthly' ? 'bg-purple-100' : isPopular ? 'bg-indigo-100' : 'bg-gray-100'
                }`}>
                  {plan.id === 'family' || plan.id === 'family_monthly' ? (
                    <Users className={`w-8 h-8 text-purple-600`} />
                  ) : (
                    <Sparkles className={`w-8 h-8 ${isPopular ? 'text-indigo-600' : 'text-gray-600'}`} />
                  )}
                </div>

                <h3 className="text-xl font-medium text-gray-900">{plan.name}</h3>

                <div className="mt-4">
                  {hasDiscount && !isFree && (
                    <div className="text-lg text-gray-400 line-through">
                      {formatPrice(plan.price)}
                    </div>
                  )}
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-lg font-medium text-gray-900">
                      {formatPrice(finalPrice)}
                    </span>
                    {!isFree && (
                      <span className="text-gray-500">/{plan.interval}</span>
                    )}
                  </div>
                  {hasDiscount && !isFree && (
                    <div className="mt-1 text-green-600 font-medium">
                      Save {formatPrice(plan.price - finalPrice)}!
                    </div>
                  )}
                </div>
              </div>

              <ul className="space-y-3 mb-4">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <Check className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                      isPopular ? 'text-indigo-600' : 'text-green-500'
                    }`} />
                    <span className="text-gray-600">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleCheckout(plan.id)}
                disabled={isFree || checkoutLoading === plan.id}
                className={`w-full py-3 px-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                  isFree
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : paymentMethod === 'paypal'
                      ? 'bg-[#0369a1] text-white hover:bg-[#0369a1]'
                      : isPopular
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700'
                        : 'bg-[#0ea5e9] text-white hover:bg-[#0284c7]'
                } disabled:opacity-50`}
              >
                {checkoutLoading === plan.id ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : isFree ? (
                  'Current Plan'
                ) : paymentMethod === 'paypal' ? (
                  <>
                    <PayPalIcon className="w-5 h-5" />
                    Pay with PayPal
                  </>
                ) : (
                  'Get Started'
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* FAQ or Trust Badges */}
      <div className="mt-6 text-center text-gray-500">
        <p>All plans include a 7-day money-back guarantee</p>
        <div className="mt-4 flex items-center justify-center gap-4">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-gray-400" />
            <span className="text-sm">Secure payment via Stripe</span>
          </div>
          <div className="flex items-center gap-2">
            <PayPalIcon className="w-5 h-5 text-[#113a2e]" />
            <span className="text-sm">PayPal available</span>
          </div>
        </div>
        <p className="mt-2">Cancel anytime</p>
      </div>
    </div>
  );
}

// PayPal Icon Component
function PayPalIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944 3.72a.77.77 0 0 1 .757-.629h6.724c2.3 0 4.032.532 5.01 1.538.46.473.775 1.003.937 1.578.169.6.19 1.312.063 2.174-.014.09-.03.18-.048.27l-.011.063v.19l.148.085c.132.076.252.16.36.251.29.246.51.543.656.877.152.345.235.745.248 1.19.013.457-.043.968-.168 1.52-.144.64-.37 1.2-.675 1.665-.282.428-.64.789-1.063 1.074-.402.27-.874.477-1.405.612-.513.13-1.091.196-1.718.196H13.38a.94.94 0 0 0-.93.794l-.054.308-.903 5.718-.042.221a.94.94 0 0 1-.93.794H7.076z" />
      <path d="M19.452 7.636c-.01.066-.023.132-.035.2-.469 2.41-2.073 3.24-4.124 3.24h-1.043a.506.506 0 0 0-.5.427l-.535 3.388-.152.962a.265.265 0 0 0 .262.307h1.834c.22 0 .406-.16.44-.377l.018-.094.348-2.21.023-.12a.447.447 0 0 1 .44-.378h.278c1.796 0 3.201-.73 3.612-2.84.172-.88.083-1.615-.373-2.132a1.773 1.773 0 0 0-.493-.373z" />
    </svg>
  );
}

export default PricingPage;
