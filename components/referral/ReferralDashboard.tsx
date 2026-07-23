import React, { useState, useEffect } from 'react';
import {
  Share2,
  Copy,
  Check,
  Gift,
  Users,
  TrendingUp,
  Award,
  ExternalLink,
  Loader2,
  ChevronRight,
} from 'lucide-react';
import { referralsApi } from '../../services/apiClient';
import type { ReferralProfile, ReferralActivity, ReferralTierConfig, ShareContent } from '../../types';

interface ReferralDashboardProps {
  onBack?: () => void;
}

export function ReferralDashboard({ onBack }: ReferralDashboardProps) {
  const [profile, setProfile] = useState<ReferralProfile | null>(null);
  const [activity, setActivity] = useState<ReferralActivity[]>([]);
  const [tiers, setTiers] = useState<ReferralTierConfig[]>([]);
  const [shareContent, setShareContent] = useState<ShareContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [profileData, activityData, tiersData, shareData] = await Promise.all([
        referralsApi.getProfile(),
        referralsApi.getActivity(10),
        referralsApi.getTiers(),
        referralsApi.getShareContent(),
      ]);
      setProfile(profileData);
      setActivity(activityData);
      setTiers(tiersData.tiers);
      setShareContent(shareData);
    } catch (error) {
      console.error('Failed to load referral data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const copyLink = async () => {
    if (profile?.referralUrl) {
      await navigator.clipboard.writeText(profile.referralUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareWhatsApp = () => {
    if (shareContent) {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(shareContent.messages.whatsapp)}`,
        '_blank'
      );
    }
  };

  const shareEmail = () => {
    if (shareContent) {
      window.open(
        `mailto:?subject=${encodeURIComponent(shareContent.messages.email.subject)}&body=${encodeURIComponent(shareContent.messages.email.body)}`,
        '_blank'
      );
    }
  };

  const getCurrentTierConfig = () => {
    if (!profile || !tiers.length) return null;
    return tiers.find((t) => t.id === profile.currentTier);
  };

  const getNextTierConfig = () => {
    if (!profile?.tierInfo.nextTier || !tiers.length) return null;
    return tiers.find((t) => t.id === profile.tierInfo.nextTier);
  };

  const tierConfig = getCurrentTierConfig();
  const nextTierConfig = getNextTierConfig();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-medium text-gray-900 flex items-center gap-3">
            <Share2 className="w-8 h-8 text-green-600" />
            Referral Program
          </h1>
          <p className="mt-1 text-gray-600">
            Share Nexpert and earn free months!
          </p>
        </div>
      </div>

      {/* Referral Link Card */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-6 text-white mb-4">
        <h2 className="text-lg font-semibold mb-4">Your Referral Link</h2>
        <div className="flex items-center gap-3">
          <div className="flex-1 bg-white/20 rounded-lg px-4 py-3 font-mono text-sm truncate">
            {profile?.referralUrl || 'Loading...'}
          </div>
          <button
            onClick={copyLink}
            className="flex items-center gap-2 px-4 py-3 bg-white text-green-600 font-semibold rounded-lg hover:bg-green-50 transition-colors"
          >
            {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>

        <div className="flex gap-3 mt-4">
          <button
            onClick={shareWhatsApp}
            className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            WhatsApp
          </button>
          <button
            onClick={shareEmail}
            className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Email
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
          <div className="text-xl font-medium text-gray-900">{profile?.totalClicks || 0}</div>
          <div className="text-sm text-gray-500 mt-1">Clicks</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
          <div className="text-xl font-medium text-gray-900">{profile?.totalSignups || 0}</div>
          <div className="text-sm text-gray-500 mt-1">Sign-ups</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
          <div className="text-xl font-medium text-green-600">{profile?.totalConversions || 0}</div>
          <div className="text-sm text-gray-500 mt-1">Converted</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
          <div className="text-xl font-medium text-indigo-600">{profile?.freeMonthsEarned || 0}</div>
          <div className="text-sm text-gray-500 mt-1">Months Earned</div>
        </div>
      </div>

      {/* Current Tier */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-100 rounded-lg">
              <Award className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                Your Tier: {tierConfig?.name || 'Starter'}
                {profile?.isAmbassador && ' (Ambassador)'}
              </h3>
              <p className="text-sm text-gray-500">
                {tierConfig?.referrerReward} per successful referral
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-medium text-indigo-600">
              {profile?.tierInfo.discountPercentage || 15}%
            </div>
            <div className="text-sm text-gray-500">Discount for friends</div>
          </div>
        </div>

        {/* Progress to Next Tier */}
        {nextTierConfig && profile && (
          <div className="mt-6">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-600">Progress to {nextTierConfig.name}</span>
              <span className="font-medium text-gray-900">
                {profile.totalConversions} / {nextTierConfig.minConversions} referrals
              </span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
                style={{
                  width: `${Math.min(100, (profile.totalConversions / nextTierConfig.minConversions) * 100)}%`,
                }}
              />
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {profile.tierInfo.conversionsToNextTier} more referral{profile.tierInfo.conversionsToNextTier !== 1 ? 's' : ''} to unlock{' '}
              <strong>{nextTierConfig.newUserDiscount}% discount</strong> for friends
            </p>
          </div>
        )}
      </div>

      {/* Tier Breakdown */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Reward Tiers</h3>
        <div className="space-y-4">
          {tiers.map((tier) => {
            const isActive = tier.id === profile?.currentTier;
            const isUnlocked = (profile?.totalConversions || 0) >= tier.minConversions;

            return (
              <div
                key={tier.id}
                className={`flex items-center justify-between p-4 rounded-lg border-2 transition-colors ${
                  isActive
                    ? 'border-indigo-500 bg-indigo-50'
                    : isUnlocked
                      ? 'border-green-200 bg-green-50'
                      : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : isUnlocked
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-300 text-gray-600'
                    }`}
                  >
                    {isActive ? <Award className="w-5 h-5" /> : isUnlocked ? <Check className="w-5 h-5" /> : tier.minConversions}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      {tier.name}
                      {tier.badge && <span className="ml-2 text-amber-500">Special</span>}
                    </div>
                    <div className="text-sm text-gray-500">
                      {tier.minConversions}+ referrals
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900">{tier.newUserDiscount}% off for friends</div>
                  <div className="text-sm text-gray-500">{tier.referrerReward}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
        {activity.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No referral activity yet. Share your link to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activity.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      item.status === 'rewarded'
                        ? 'bg-green-500'
                        : item.status === 'subscribed'
                          ? 'bg-blue-500'
                          : item.status === 'signed_up'
                            ? 'bg-amber-500'
                            : 'bg-gray-400'
                    }`}
                  />
                  <div>
                    <span className="font-medium text-gray-900">
                      {item.referredName || 'Someone'}
                    </span>
                    <span className="text-gray-600 ml-2">
                      {item.status === 'rewarded'
                        ? 'subscribed!'
                        : item.status === 'subscribed'
                          ? 'subscribed'
                          : item.status === 'signed_up'
                            ? 'signed up'
                            : 'clicked your link'}
                    </span>
                  </div>
                </div>
                {item.rewardMonths && (
                  <span className="text-green-600 font-medium">
                    +{item.rewardMonths} month{item.rewardMonths > 1 ? 's' : ''}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
