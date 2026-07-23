import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Settings,
  CreditCard,
  Share2,
  ChevronRight,
  Target,
  Brain,
  FileText,
  Calendar,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useAuth, useSubscription } from '../../context/AuthContext';
import { profilesApi } from '../../services/apiClient';
import type { StudentProfile } from '../../types';

interface IndividualDashboardProps {
  onViewRoadmap?: () => void;
  onViewAssessments?: () => void;
  onViewStrategicPlan?: () => void;
  onViewChat?: () => void;
  onEditProfile?: (profile: StudentProfile) => void;
  onSettings?: () => void;
  onBilling?: () => void;
  onReferrals?: () => void;
}

export function IndividualDashboard({
  onViewRoadmap,
  onViewAssessments,
  onViewStrategicPlan,
  onViewChat,
  onEditProfile,
  onSettings,
  onBilling,
  onReferrals,
}: IndividualDashboardProps) {
  const { user } = useAuth();
  const { tier, limits, isPremium, isFree } = useSubscription();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const profiles = await profilesApi.getAll();
      if (profiles.length > 0) {
        setProfile(profiles[0]);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTierBadge = () => {
    if (isPremium) return { text: 'Premium', color: 'bg-indigo-100 text-indigo-700' };
    return { text: 'Free', color: 'bg-gray-100 text-gray-700' };
  };

  const tierBadge = getTierBadge();

  const colorClasses: Record<string, string> = {
    blue: 'from-blue-500 to-blue-600',
    rose: 'from-rose-500 to-rose-600',
    emerald: 'from-emerald-500 to-emerald-600',
    amber: 'from-amber-500 to-amber-600',
    indigo: 'from-indigo-500 to-indigo-600',
    slate: 'from-slate-500 to-slate-600',
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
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
            <GraduationCap className="w-8 h-8 text-indigo-600" />
            My Dashboard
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

      {/* Profile Card */}
      {profile ? (
        <div className={`bg-gradient-to-r ${colorClasses[profile.profileColor] || colorClasses.indigo} rounded-xl p-6 text-white mb-4`}>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-medium">{profile.name}</h2>
              <p className="text-white/80 mt-1">
                Year {profile.currentYearLevel} • {profile.curriculum} • {profile.school || 'No school set'}
              </p>
              {profile.degreeTarget && (
                <p className="mt-2 flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  {profile.degreeTarget} {profile.majorTarget && `in ${profile.majorTarget}`}
                </p>
              )}
            </div>
            <button
              onClick={() => onEditProfile?.(profile)}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              Edit Profile
            </button>
          </div>

          {profile.targetUniversities && profile.targetUniversities.length > 0 && (
            <div className="mt-4 pt-4 border-t border-white/20">
              <p className="text-sm text-white/60 mb-2">Target Universities</p>
              <div className="flex flex-wrap gap-2">
                {profile.targetUniversities.slice(0, 3).map((uni, i) => (
                  <span key={i} className="px-3 py-1 bg-white/20 rounded-full text-sm">
                    {uni}
                  </span>
                ))}
                {profile.targetUniversities.length > 3 && (
                  <span className="px-3 py-1 bg-white/20 rounded-full text-sm">
                    +{profile.targetUniversities.length - 3} more
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-5 text-center mb-4">
          <GraduationCap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Complete Your Profile</h3>
          <p className="text-gray-500 mb-4">Add your details to get personalized recommendations</p>
          <button
            onClick={() => onEditProfile?.({} as StudentProfile)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Set Up Profile
          </button>
        </div>
      )}

      {/* Quick Actions Grid */}
      <h3 className="text-lg font-semibold text-gray-900 mb-4">My Progress</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <button
          onClick={onViewAssessments}
          className="flex items-center gap-4 p-5 bg-white rounded-xl border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all text-left"
        >
          <div className="p-3 bg-purple-100 rounded-lg">
            <Brain className="w-6 h-6 text-purple-600" />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-gray-900">Assessments</div>
            <div className="text-sm text-gray-500">
              {profile?.assessmentCompleted ? 'View your results' : 'Take career assessment'}
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </button>

        <button
          onClick={onViewRoadmap}
          className="flex items-center gap-4 p-5 bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all text-left"
        >
          <div className="p-3 bg-blue-100 rounded-lg">
            <Target className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-gray-900">University Matches</div>
            <div className="text-sm text-gray-500">View recommended pathways</div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </button>

        <button
          onClick={onViewStrategicPlan}
          className="flex items-center gap-4 p-5 bg-white rounded-xl border border-gray-200 hover:border-green-300 hover:shadow-md transition-all text-left"
        >
          <div className="p-3 bg-green-100 rounded-lg">
            <FileText className="w-6 h-6 text-green-600" />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-gray-900">Strategic Plan</div>
            <div className="text-sm text-gray-500">Your 2-year academic roadmap</div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </button>

        <button
          onClick={onViewChat}
          className="flex items-center gap-4 p-5 bg-white rounded-xl border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all text-left relative"
        >
          <div className="p-3 bg-indigo-100 rounded-lg">
            <Sparkles className="w-6 h-6 text-indigo-600" />
          </div>
          <div className="flex-1">
            <div className="font-semibold text-gray-900">AI Counselor</div>
            <div className="text-sm text-gray-500">
              {isFree ? `${limits.aiRequestsPerDay} requests/day` : 'Unlimited access'}
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
          {isPremium && (
            <span className="absolute top-2 right-2 px-2 py-0.5 bg-indigo-600 text-white text-xs rounded-full">
              PRO
            </span>
          )}
        </button>
      </div>

      {/* Additional Actions */}
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Account</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <button
          onClick={onBilling}
          className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all text-left"
        >
          <CreditCard className="w-5 h-5 text-gray-400" />
          <div>
            <div className="font-medium text-gray-900">Billing</div>
            <div className="text-xs text-gray-500">Manage subscription</div>
          </div>
        </button>

        <button
          onClick={onReferrals}
          className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all text-left"
        >
          <Share2 className="w-5 h-5 text-gray-400" />
          <div>
            <div className="font-medium text-gray-900">Referrals</div>
            <div className="text-xs text-gray-500">Earn free months</div>
          </div>
        </button>

        <button
          onClick={onSettings}
          className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all text-left"
        >
          <Settings className="w-5 h-5 text-gray-400" />
          <div>
            <div className="font-medium text-gray-900">Settings</div>
            <div className="text-xs text-gray-500">Preferences</div>
          </div>
        </button>
      </div>

      {/* Upgrade Banner for Free Users */}
      {isFree && (
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Unlock Premium Features</h3>
              <p className="text-indigo-100 mt-1">
                Get unlimited AI access, strategic planning, and more
              </p>
            </div>
            <button
              onClick={onBilling}
              className="px-6 py-3 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition-colors"
            >
              Upgrade Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
