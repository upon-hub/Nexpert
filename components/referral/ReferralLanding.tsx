import React, { useState, useEffect } from 'react';
import { Gift, Sparkles, Check, ArrowRight, Loader2 } from 'lucide-react';
import { referralsApi } from '../../services/apiClient';

interface ReferralLandingProps {
  referralCode: string;
  onContinue?: (code: string, discount: number) => void;
}

export function ReferralLanding({ referralCode, onContinue }: ReferralLandingProps) {
  const [referralInfo, setReferralInfo] = useState<{
    referrerName: string;
    discountPercentage: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadReferralInfo();
  }, [referralCode]);

  const loadReferralInfo = async () => {
    try {
      const data = await referralsApi.getCodeInfo(referralCode);
      setReferralInfo(data);

      // Store in localStorage for checkout
      localStorage.setItem('referral_code', referralCode);
      localStorage.setItem('referral_discount', String(data.discountPercentage));
    } catch (error) {
      console.error('Invalid referral code:', error);
      setError('This referral link is invalid or has expired.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinue = () => {
    if (referralInfo) {
      onContinue?.(referralCode, referralInfo.discountPercentage);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
            <Gift className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Referral Link</h1>
          <p className="text-gray-600 mb-8">{error}</p>
          <a
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            Go to Homepage
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center p-6">
      <div className="max-w-lg w-full">
        {/* Gift Card */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl p-8 text-white text-center mb-6 shadow-2xl">
          <div className="w-20 h-20 mx-auto mb-6 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <Gift className="w-10 h-10" />
          </div>

          <h1 className="text-3xl font-bold mb-2">You've Been Invited!</h1>
          <p className="text-green-100 text-lg mb-6">
            {referralInfo?.referrerName} wants you to try Nexpert
          </p>

          <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6">
            <div className="text-5xl font-bold mb-2">
              {referralInfo?.discountPercentage}% OFF
            </div>
            <p className="text-green-100">Your first year subscription</p>
          </div>
        </div>

        {/* Benefits */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">What you'll get with Nexpert:</h2>
          <ul className="space-y-3">
            {[
              'AI-powered university pathway planning',
              'Career assessments (RIASEC + Tahatū)',
              'Personalized 2-year academic roadmaps',
              'Access to 16 top NZ & AU universities',
              'Real-time AI counselor chat',
            ].map((benefit, index) => (
              <li key={index} className="flex items-center gap-3">
                <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 text-green-600" />
                </div>
                <span className="text-gray-700">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* CTA Button */}
        <button
          onClick={handleContinue}
          className="w-full py-4 px-6 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-lg font-semibold rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-3"
        >
          <Sparkles className="w-5 h-5" />
          Claim Your {referralInfo?.discountPercentage}% Discount
          <ArrowRight className="w-5 h-5" />
        </button>

        <p className="text-center text-gray-500 text-sm mt-4">
          Your discount will be automatically applied at checkout
        </p>
      </div>
    </div>
  );
}
