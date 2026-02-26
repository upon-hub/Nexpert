// User Settings Service
// Manages user preferences, subscription status, and application settings

import { UserSettings, Subscription, SubscriptionTier } from '../types';

// ============================================================================
// LOCAL STORAGE KEYS
// ============================================================================

const STORAGE_KEYS = {
  USER_SETTINGS: 'nexpert_user_settings',
  SUBSCRIPTIONS: 'nexpert_subscriptions'
};

// ============================================================================
// DEFAULT SETTINGS
// ============================================================================

export const getDefaultUserSettings = (userId: string): UserSettings => ({
  id: `settings_${Date.now()}`,
  userId,

  // Notification Preferences
  emailNotifications: true,
  pushNotifications: false,
  weeklyDigest: true,

  // Privacy Settings
  profileVisibility: 'private',
  shareAssessmentResults: false,

  // AI Preferences
  aiChatEnabled: true,
  preferredAiModel: 'auto',

  // Display Settings
  theme: 'system',
  language: 'en',

  // Subscription (defaults to free)
  subscriptionTier: 'free',
  subscriptionStatus: 'active',

  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

export const getDefaultSubscription = (userId: string): Subscription => ({
  id: `sub_${Date.now()}`,
  userId,
  tier: 'free',
  status: 'active',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
});

// ============================================================================
// USER SETTINGS SERVICE
// ============================================================================

export const userSettingsService = {
  // Get all user settings from storage
  getAllSettings: (): UserSettings[] => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER_SETTINGS);
    return saved ? JSON.parse(saved) : [];
  },

  // Get settings for a specific user
  getSettings: (userId: string): UserSettings => {
    const allSettings = userSettingsService.getAllSettings();
    const userSettings = allSettings.find(s => s.userId === userId);

    if (!userSettings) {
      // Create default settings if not found
      const newSettings = getDefaultUserSettings(userId);
      userSettingsService.saveSettings(newSettings);
      return newSettings;
    }

    return userSettings;
  },

  // Save user settings
  saveSettings: (settings: UserSettings): void => {
    const allSettings = userSettingsService.getAllSettings();
    const index = allSettings.findIndex(s => s.userId === settings.userId);

    settings.updatedAt = new Date().toISOString();

    if (index > -1) {
      allSettings[index] = settings;
    } else {
      allSettings.push(settings);
    }

    localStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(allSettings));
  },

  // Update specific settings fields
  updateSettings: (userId: string, updates: Partial<UserSettings>): UserSettings => {
    const settings = userSettingsService.getSettings(userId);
    const updatedSettings = { ...settings, ...updates, updatedAt: new Date().toISOString() };
    userSettingsService.saveSettings(updatedSettings);
    return updatedSettings;
  },

  // Delete user settings
  deleteSettings: (userId: string): void => {
    const allSettings = userSettingsService.getAllSettings();
    const filtered = allSettings.filter(s => s.userId !== userId);
    localStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(filtered));
  },

  // Reset settings to defaults
  resetSettings: (userId: string): UserSettings => {
    const newSettings = getDefaultUserSettings(userId);
    userSettingsService.saveSettings(newSettings);
    return newSettings;
  }
};

// ============================================================================
// SUBSCRIPTION SERVICE
// ============================================================================

export const subscriptionService = {
  // Get all subscriptions
  getAllSubscriptions: (): Subscription[] => {
    const saved = localStorage.getItem(STORAGE_KEYS.SUBSCRIPTIONS);
    return saved ? JSON.parse(saved) : [];
  },

  // Get subscription for a user
  getSubscription: (userId: string): Subscription => {
    const allSubs = subscriptionService.getAllSubscriptions();
    const userSub = allSubs.find(s => s.userId === userId);

    if (!userSub) {
      const newSub = getDefaultSubscription(userId);
      subscriptionService.saveSubscription(newSub);
      return newSub;
    }

    return userSub;
  },

  // Save subscription
  saveSubscription: (subscription: Subscription): void => {
    const allSubs = subscriptionService.getAllSubscriptions();
    const index = allSubs.findIndex(s => s.userId === subscription.userId);

    subscription.updatedAt = new Date().toISOString();

    if (index > -1) {
      allSubs[index] = subscription;
    } else {
      allSubs.push(subscription);
    }

    localStorage.setItem(STORAGE_KEYS.SUBSCRIPTIONS, JSON.stringify(allSubs));

    // Also update user settings with subscription info
    userSettingsService.updateSettings(subscription.userId, {
      subscriptionTier: subscription.tier,
      subscriptionStatus: subscription.status
    });
  },

  // Upgrade subscription
  upgradeSubscription: (userId: string, newTier: SubscriptionTier, stripeSubscriptionId?: string): Subscription => {
    const subscription = subscriptionService.getSubscription(userId);

    subscription.tier = newTier;
    subscription.status = 'active';
    subscription.stripeSubscriptionId = stripeSubscriptionId;
    subscription.currentPeriodStart = new Date().toISOString();

    // Set period end based on tier (monthly)
    const periodEnd = new Date();
    periodEnd.setMonth(periodEnd.getMonth() + 1);
    subscription.currentPeriodEnd = periodEnd.toISOString();

    subscriptionService.saveSubscription(subscription);
    return subscription;
  },

  // Cancel subscription
  cancelSubscription: (userId: string): Subscription => {
    const subscription = subscriptionService.getSubscription(userId);
    subscription.status = 'cancelled';
    subscription.cancelAtPeriodEnd = true;
    subscriptionService.saveSubscription(subscription);
    return subscription;
  },

  // Check if user has premium access
  hasPremiumAccess: (userId: string): boolean => {
    const subscription = subscriptionService.getSubscription(userId);
    return subscription.tier !== 'free' && subscription.status === 'active';
  },

  // Get subscription tier
  getSubscriptionTier: (userId: string): SubscriptionTier => {
    const subscription = subscriptionService.getSubscription(userId);
    return subscription.tier;
  },

  // Check if subscription is active
  isSubscriptionActive: (userId: string): boolean => {
    const subscription = subscriptionService.getSubscription(userId);

    if (subscription.status !== 'active') {
      return false;
    }

    // Check if current period has ended
    if (subscription.currentPeriodEnd) {
      const endDate = new Date(subscription.currentPeriodEnd);
      if (endDate < new Date()) {
        // Period ended, downgrade to free
        subscription.tier = 'free';
        subscription.status = 'expired';
        subscriptionService.saveSubscription(subscription);
        return false;
      }
    }

    return true;
  }
};

// ============================================================================
// FEATURE ACCESS SERVICE
// ============================================================================

export interface FeatureAccess {
  hasAccess: boolean;
  reason?: string;
  upgradeRequired?: boolean;
}

export const featureAccessService = {
  // Check access to specific features based on subscription
  checkAccess: (userId: string, feature: string): FeatureAccess => {
    const subscription = subscriptionService.getSubscription(userId);
    const tier = subscription.tier;

    // Feature access matrix
    const featureMatrix: Record<string, SubscriptionTier[]> = {
      // Free features
      'basic_profile': ['free', 'premium', 'family'],
      'university_browser': ['free', 'premium', 'family'],
      'single_profile': ['free', 'premium', 'family'],
      'riasec_assessment': ['free', 'premium', 'family'],
      'tahatu_assessment': ['free', 'premium', 'family'],

      // Premium features
      'ai_chatbot': ['premium', 'family'],
      'strategic_plan': ['premium', 'family'],
      'multiple_profiles': ['premium', 'family'],
      'assessment_recommendations': ['premium', 'family'],
      'export_plans': ['premium', 'family'],
      'chatgpt_access': ['premium', 'family'],
      'profile_history': ['premium', 'family'],
      'unlimited_chat': ['premium', 'family'],

      // Family features (deferred: api_access, white_label, custom_branding, bulk_management)
      'priority_support': ['family']
    };

    const allowedTiers = featureMatrix[feature];

    if (!allowedTiers) {
      // Unknown feature, default to requiring premium
      return {
        hasAccess: tier !== 'free',
        reason: 'This feature requires a premium subscription',
        upgradeRequired: tier === 'free'
      };
    }

    const hasAccess = allowedTiers.includes(tier);

    if (!hasAccess) {
      const requiredTier = allowedTiers[0];
      return {
        hasAccess: false,
        reason: `This feature requires ${requiredTier} subscription`,
        upgradeRequired: true
      };
    }

    return { hasAccess: true };
  },

  // Get all features available to user
  getAvailableFeatures: (userId: string): string[] => {
    const tier = subscriptionService.getSubscriptionTier(userId);

    const allFeatures = [
      'basic_profile',
      'university_browser',
      'single_profile',
      'riasec_assessment',
      'tahatu_assessment',
      'ai_chatbot',
      'strategic_plan',
      'multiple_profiles',
      'assessment_recommendations',
      'export_plans',
      'chatgpt_access',
      'profile_history',
      'unlimited_chat',
      'priority_support'
    ];

    return allFeatures.filter(feature => {
      const access = featureAccessService.checkAccess(userId, feature);
      return access.hasAccess;
    });
  },

  // Get features that would be unlocked with upgrade
  getUpgradeFeatures: (userId: string, targetTier: SubscriptionTier): string[] => {
    const currentFeatures = featureAccessService.getAvailableFeatures(userId);

    // Temporarily check what would be available at target tier
    const subscription = subscriptionService.getSubscription(userId);
    const originalTier = subscription.tier;

    subscription.tier = targetTier;
    const targetFeatures = featureAccessService.getAvailableFeatures(userId);

    // Restore original tier
    subscription.tier = originalTier;

    // Return newly available features
    return targetFeatures.filter(f => !currentFeatures.includes(f));
  }
};

// ============================================================================
// SUBSCRIPTION TIER INFORMATION
// ============================================================================

export interface TierInfo {
  name: string;
  price: {
    monthly: number;
    annual: number;
  };
  features: string[];
  limits: {
    profiles: number | 'unlimited';
    aiRequestsPerDay: number | 'unlimited';
    historyDays: number | 'unlimited';
  };
  recommended?: boolean;
}

export const SUBSCRIPTION_TIERS: Record<SubscriptionTier, TierInfo> = {
  free: {
    name: 'Free',
    price: { monthly: 0, annual: 0 },
    features: [
      'Single student profile',
      'University browser',
      'RIASEC assessment',
      'Tahatū assessment',
      'Basic planning tools'
    ],
    limits: {
      profiles: 1,
      aiRequestsPerDay: 5,
      historyDays: 7
    }
  },
  premium: {
    name: 'Premium',
    price: { monthly: 9.99, annual: 79.99 },
    features: [
      'Up to 5 student profiles',
      'AI counselor chatbot',
      'Strategic plan generation',
      'Assessment recommendations',
      'Export plans to PDF',
      'ChatGPT integration',
      '1 year profile history',
      'Email support'
    ],
    limits: {
      profiles: 5,
      aiRequestsPerDay: 100,
      historyDays: 365
    },
    recommended: true
  },
  family: {
    name: 'Family',
    price: { monthly: 14.99, annual: 119.99 },
    features: [
      'Unlimited student profiles',
      'All Premium features',
      'Multi-parent access (2 parents)',
      'Family dashboard view',
      'Priority support',
      'Early access to new features'
    ],
    limits: {
      profiles: 'unlimited',
      aiRequestsPerDay: 100,
      historyDays: 365
    }
  }
};

export const getTierInfo = (tier: SubscriptionTier): TierInfo => {
  return SUBSCRIPTION_TIERS[tier];
};
