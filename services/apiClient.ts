import type {
  AuthUser,
  AuthResponse,
  LoginCredentials,
  RegisterData,
  SubscriptionPlan,
  SubscriptionStatus,
  ReferralProfile,
  ReferralActivity,
  ReferralTierConfig,
  ShareContent,
  CouponValidation,
  LoginResult,
  MfaStatus,
  StudentProfile,
  UserSettings,
  Invoice,
} from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiError extends Error {
  status: number;
  data: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  const token = localStorage.getItem('auth_token');

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data.error || 'Request failed',
      response.status,
      data
    );
  }

  return data;
}

// Export the request function for other modules that need raw API access
export { request };

// Auth API
export const authApi = {
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (response.token) {
      localStorage.setItem('auth_token', response.token);
    }
    return response;
  },

  /**
   * Returns either a session or an MFA challenge — callers must check
   * `isMfaChallenge` before assuming they are signed in.
   */
  async login(credentials: LoginCredentials): Promise<LoginResult> {
    const response = await request<LoginResult>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if ('token' in response && response.token) {
      localStorage.setItem('auth_token', response.token);
    }
    return response;
  },

  /** Second step of login: exchange the challenge for a session. */
  async completeMfaLogin(mfaToken: string, code: string, rememberMe = false): Promise<AuthResponse> {
    const response = await request<AuthResponse>('/auth/login/mfa', {
      method: 'POST',
      body: JSON.stringify({ mfaToken, code, rememberMe }),
    });
    if (response.token) {
      localStorage.setItem('auth_token', response.token);
    }
    return response;
  },

  async logout(): Promise<void> {
    try {
      await request('/auth/logout', { method: 'POST' });
    } finally {
      localStorage.removeItem('auth_token');
    }
  },

  async getCurrentUser(): Promise<AuthUser> {
    return request<AuthUser>('/auth/me');
  },

  async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    return request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(token: string, password: string): Promise<{ success: boolean; message: string }> {
    return request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password }),
    });
  },

  async verifyEmail(token: string): Promise<{ success: boolean; message: string }> {
    return request(`/auth/verify-email?token=${token}`);
  },

  async resendVerification(): Promise<{ success: boolean; message: string }> {
    return request('/auth/resend-verification', { method: 'POST' });
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; token?: string }> {
    const response = await request<{ success: boolean; token?: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    // A password change revokes other sessions; keep this device signed in.
    if (response.token) {
      localStorage.setItem('auth_token', response.token);
    }
    return response;
  },

  // --- Multi-factor authentication (self-service) ---

  async getMfaStatus(): Promise<MfaStatus> {
    return request('/auth/mfa');
  },

  async startMfaSetup(): Promise<{ secret: string; otpauthUri: string }> {
    return request('/auth/mfa/setup', { method: 'POST' });
  },

  async enableMfa(code: string): Promise<{ success: boolean; backupCodes: string[] }> {
    return request('/auth/mfa/enable', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  async disableMfa(password: string, code: string): Promise<{ success: boolean }> {
    return request('/auth/mfa/disable', {
      method: 'POST',
      body: JSON.stringify({ password, code }),
    });
  },

  async regenerateBackupCodes(code: string): Promise<{ success: boolean; backupCodes: string[] }> {
    return request('/auth/mfa/backup-codes', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },
};

// Users API
export const usersApi = {
  async updateProfile(data: { name?: string; avatarUrl?: string }): Promise<AuthUser> {
    return request('/users/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async getSettings(): Promise<UserSettings> {
    return request('/users/settings');
  },

  async updateSettings(settings: Partial<UserSettings>): Promise<UserSettings> {
    return request('/users/settings', {
      method: 'PATCH',
      body: JSON.stringify(settings),
    });
  },

  async deleteAccount(password: string): Promise<{ success: boolean }> {
    return request('/users/account', {
      method: 'DELETE',
      body: JSON.stringify({ password }),
    });
  },

  async exportData(): Promise<any> {
    return request('/users/export');
  },
};

// Subscriptions API
export const subscriptionsApi = {
  async getPlans(): Promise<{ plans: SubscriptionPlan[] }> {
    return request('/subscriptions/plans');
  },

  async getStatus(): Promise<SubscriptionStatus> {
    return request('/subscriptions/status');
  },

  async createCheckout(
    planId: string,
    referralCode?: string,
    couponCode?: string
  ): Promise<{ sessionId: string; url: string }> {
    return request('/subscriptions/checkout', {
      method: 'POST',
      body: JSON.stringify({ planId, referralCode, couponCode }),
    });
  },

  async createBillingPortal(): Promise<{ url: string }> {
    return request('/subscriptions/billing-portal', { method: 'POST' });
  },

  async cancel(immediate?: boolean): Promise<{ success: boolean }> {
    return request('/subscriptions/cancel', {
      method: 'POST',
      body: JSON.stringify({ immediate }),
    });
  },

  async getHistory(): Promise<any[]> {
    return request('/subscriptions/history');
  },

  async getInvoices(): Promise<Invoice[]> {
    return request('/subscriptions/invoices');
  },
};

// Referrals API
export const referralsApi = {
  async getCodeInfo(code: string): Promise<{
    referrerName: string;
    discountPercentage: number;
    code: string;
  }> {
    return request(`/referrals/code/${code}`);
  },

  async getProfile(): Promise<ReferralProfile> {
    return request('/referrals/profile');
  },

  async getStats(): Promise<ReferralProfile> {
    return request('/referrals/stats');
  },

  async getActivity(limit?: number): Promise<ReferralActivity[]> {
    return request(`/referrals/activity${limit ? `?limit=${limit}` : ''}`);
  },

  async getTiers(): Promise<{ tiers: ReferralTierConfig[] }> {
    return request('/referrals/tiers');
  },

  async getShareContent(): Promise<ShareContent> {
    return request('/referrals/share-content');
  },
};

// Coupons API
export const couponsApi = {
  async validate(code: string, planId?: string): Promise<CouponValidation> {
    return request('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, planId }),
    });
  },
};

// PayPal API
export const paypalApi = {
  async getClientId(): Promise<{ clientId: string }> {
    return request('/paypal/client-id');
  },

  async createOrder(
    tier: 'premium' | 'family',
    referralCode?: string,
    couponCode?: string
  ): Promise<{
    orderId: string;
    status: string;
    links: Array<{ rel: string; href: string }>;
  }> {
    return request('/paypal/create-order', {
      method: 'POST',
      body: JSON.stringify({ tier, referralCode, couponCode }),
    });
  },

  async captureOrder(orderId: string): Promise<{
    success: boolean;
    subscription: any;
    message: string;
  }> {
    return request('/paypal/capture-order', {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    });
  },

  async getOrderStatus(orderId: string): Promise<{
    orderId: string;
    status: string;
    createTime: string;
    updateTime: string;
  }> {
    return request(`/paypal/order/${orderId}`);
  },

  async createSubscription(
    tier: 'premium' | 'family',
    referralCode?: string
  ): Promise<{
    planId: string;
    customId: string;
    applicationContext: {
      brand_name: string;
      return_url: string;
      cancel_url: string;
    };
  }> {
    return request('/paypal/create-subscription', {
      method: 'POST',
      body: JSON.stringify({ tier, referralCode }),
    });
  },
};

// Profiles API
export const profilesApi = {
  async getAll(): Promise<StudentProfile[]> {
    return request('/profiles');
  },

  async getById(id: string): Promise<StudentProfile> {
    return request(`/profiles/${id}`);
  },

  async create(data: Partial<StudentProfile>): Promise<StudentProfile> {
    return request('/profiles', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id: string, data: Partial<StudentProfile>): Promise<StudentProfile> {
    return request(`/profiles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async delete(id: string): Promise<{ success: boolean }> {
    return request(`/profiles/${id}`, { method: 'DELETE' });
  },

  async getHistory(id: string): Promise<any[]> {
    return request(`/profiles/${id}/history`);
  },

  async restore(id: string, revisionId: string): Promise<StudentProfile> {
    return request(`/profiles/${id}/restore/${revisionId}`, { method: 'POST' });
  },
};

// Assessments API (server-side persistence for assessment results + history)
export interface AssessmentSaveResponse {
  success: boolean;
  assessmentProfile: any;
  assessmentCompleted: boolean;
  profile: StudentProfile;
}
export interface AssessmentGetResponse {
  assessmentProfile: any;
  assessmentCompleted: boolean;
  assessmentDate: string | null;
}
export const assessmentsApi = {
  async saveAssessment(profileId: string, results: any): Promise<AssessmentSaveResponse> {
    return request(`/profiles/${profileId}/assessment`, {
      method: 'POST',
      body: JSON.stringify(results),
    });
  },

  async getAssessment(profileId: string): Promise<AssessmentGetResponse> {
    return request(`/profiles/${profileId}/assessment`);
  },

  async getAssessmentHistory(profileId: string): Promise<any[]> {
    return request(`/profiles/${profileId}/assessment/history`);
  },
};

// AI API (server-side proxy with filtering and token tracking)
export const aiApi = {
  async generateStrategicPlan(profile: Record<string, any>): Promise<{
    data: any;
    tokenUsage?: { inputTokens: number; outputTokens: number; totalTokens: number };
  }> {
    return request('/ai/strategic-plan', {
      method: 'POST',
      body: JSON.stringify(profile),
    });
  },

  async chat(message: string, history: { role: string; text: string }[] = []): Promise<{
    message: string;
    tokenUsage?: { inputTokens: number; outputTokens: number; totalTokens: number };
  }> {
    return request('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history }),
    });
  },
};

// Export combined API
export const api = {
  auth: authApi,
  users: usersApi,
  subscriptions: subscriptionsApi,
  referrals: referralsApi,
  coupons: couponsApi,
  profiles: profilesApi,
  assessments: assessmentsApi,
  paypal: paypalApi,
  ai: aiApi,
};

export { ApiError };
export default api;
