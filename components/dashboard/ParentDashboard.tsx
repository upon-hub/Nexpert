import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Settings,
  CreditCard,
  Share2,
  ChevronRight,
  GraduationCap,
  BarChart3,
  Calendar,
  Loader2,
} from 'lucide-react';
import { useAuth, useSubscription } from '../../context/AuthContext';
import { profilesApi } from '../../services/apiClient';
import type { StudentProfile } from '../../types';
import { ProfileCard } from '../profile/ProfileCard';

interface ParentDashboardProps {
  onSelectProfile?: (profile: StudentProfile) => void;
  onAddChild?: () => void;
  onSettings?: () => void;
  onBilling?: () => void;
  onReferrals?: () => void;
}

export function ParentDashboard({
  onSelectProfile,
  onAddChild,
  onSettings,
  onBilling,
  onReferrals,
}: ParentDashboardProps) {
  const { user } = useAuth();
  const { tier, limits, isFamily, isPremium } = useSubscription();
  const [profiles, setProfiles] = useState<StudentProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    try {
      const data = await profilesApi.getAll();
      setProfiles(data);
    } catch (error) {
      console.error('Failed to load profiles:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const canAddMore = limits.maxProfiles === -1 || profiles.length < limits.maxProfiles;

  const getTierBadge = () => {
    if (isFamily) return { text: 'Family', color: 'bg-purple-100 text-purple-700' };
    if (isPremium) return { text: 'Premium', color: 'bg-indigo-100 text-indigo-700' };
    return { text: 'Free', color: 'bg-gray-100 text-gray-700' };
  };

  const tierBadge = getTierBadge();

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Users className="w-8 h-8 text-indigo-600" />
            Family Dashboard
          </h1>
          <p className="mt-1 text-gray-600">
            Welcome back, {user?.name?.split(' ')[0]}!
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${tierBadge.color}`}>
            {tierBadge.text}
          </span>
          <button
            onClick={onSettings}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            title="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <button
          onClick={onBilling}
          className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all text-left"
        >
          <div className="p-3 bg-indigo-100 rounded-lg">
            <CreditCard className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <div className="font-semibold text-gray-900">Billing</div>
            <div className="text-sm text-gray-500">Manage subscription</div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400 ml-auto" />
        </button>

        <button
          onClick={onReferrals}
          className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:border-green-300 hover:shadow-md transition-all text-left"
        >
          <div className="p-3 bg-green-100 rounded-lg">
            <Share2 className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <div className="font-semibold text-gray-900">Referrals</div>
            <div className="text-sm text-gray-500">Earn free months</div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400 ml-auto" />
        </button>

        <button
          onClick={onSettings}
          className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all text-left"
        >
          <div className="p-3 bg-purple-100 rounded-lg">
            <BarChart3 className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <div className="font-semibold text-gray-900">Family Report</div>
            <div className="text-sm text-gray-500">Compare progress</div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400 ml-auto" />
        </button>
      </div>

      {/* Student Profiles Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Your Children</h2>
          {canAddMore && (
            <button
              onClick={onAddChild}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Child
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          </div>
        ) : profiles.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border-2 border-dashed border-gray-300">
            <GraduationCap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No profiles yet</h3>
            <p className="text-gray-500 mb-6">Add your first child's profile to get started</p>
            <button
              onClick={onAddChild}
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add First Child
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {profiles.map((profile) => (
              <ProfileCard
                key={profile.id}
                profile={profile}
                onClick={() => onSelectProfile?.(profile)}
              />
            ))}

            {canAddMore && (
              <button
                onClick={onAddChild}
                className="flex flex-col items-center justify-center p-6 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 hover:border-indigo-400 hover:bg-indigo-50 transition-all min-h-[200px]"
              >
                <Plus className="w-8 h-8 text-gray-400 mb-2" />
                <span className="text-gray-600 font-medium">Add Child</span>
              </button>
            )}
          </div>
        )}

        {!canAddMore && (
          <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-amber-800 text-sm">
              You've reached your profile limit ({limits.maxProfiles} profiles).{' '}
              <button onClick={onBilling} className="font-medium underline">
                Upgrade to add more
              </button>
            </p>
          </div>
        )}
      </div>

      {/* Subscription Info */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">
              {isFamily ? 'Family Plan' : isPremium ? 'Premium Plan' : 'Free Plan'}
            </h3>
            <p className="text-indigo-100 mt-1">
              {isFamily
                ? 'Unlimited profiles, all features included'
                : isPremium
                  ? `${limits.maxProfiles} profiles, unlimited AI access`
                  : `${limits.maxProfiles} profile, ${limits.aiRequestsPerDay} AI requests/day`}
            </p>
          </div>
          {!isFamily && (
            <button
              onClick={onBilling}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              Upgrade
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
