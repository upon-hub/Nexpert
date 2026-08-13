/**
 * Client for /api/admin.
 *
 * Mirrors the server's PII posture: list responses arrive masked, and
 * `reveal` is an explicit, audited opt-in that the UI must ask for deliberately.
 */
import { request } from './apiClient';
import type { UserRole } from '../types';

export interface AdminOverview {
  users: {
    total: number;
    active: number;
    students: number;
    parents: number;
    verified: number;
    new_30d: number;
  };
  subscriptions: { active: number; premium: number; family: number };
  ai: { requests_30d: number; tokens_30d: string; cost_30d: string };
  privilegedAccounts: { total: number; with_mfa: number };
  health: { mfaEnforced: boolean; encryptionConfigured: boolean; adminsWithoutMfa: number };
}

export interface AdminUserSummary {
  id: string;
  email: string;
  name: string;
  account_type: 'parent' | 'student';
  role: UserRole;
  is_active: boolean;
  email_verified: boolean;
  mfa_enabled: boolean;
  locked_until: string | null;
  created_at: string;
  last_login_at: string | null;
  subscription_tier: 'free' | 'premium' | 'family';
  subscription_status: string | null;
  current_period_end: string | null;
  profile_count: number;
  masked: boolean;
}

export interface AdminUserListResponse {
  total: number;
  limit: number;
  offset: number;
  masked: boolean;
  users: AdminUserSummary[];
}

export interface AdminUserDetail {
  user: AdminUserSummary & {
    failed_login_count: number;
    deactivated_at: string | null;
    deactivated_reason: string | null;
    stripe_customer_id: string | null;
  };
  subscriptions: Array<Record<string, any>>;
  profiles: Array<Record<string, any>>;
  settings: Record<string, any> | null;
  aiUsage30d: {
    requests: number;
    tokens_input: string;
    tokens_output: string;
    cost_estimate: string;
    last_request_at: string | null;
  };
  aiQuota: AdminAiQuota | null;
  mfa: { enabled: boolean; confirmedAt: string | null; backupCodesRemaining: number };
  masked: boolean;
}

export interface AdminAiQuota {
  user_id: string;
  daily_request_limit: number | null;
  monthly_token_limit: string | null;
  monthly_cost_limit_usd: string | null;
  preferred_provider: string | null;
  preferred_model: string | null;
  ai_disabled: boolean;
  notes: string | null;
}

export interface AdminUserFilters {
  q?: string;
  role?: UserRole;
  accountType?: 'parent' | 'student';
  tier?: 'free' | 'premium' | 'family';
  status?: 'active' | 'inactive' | 'locked';
  emailVerified?: 'true' | 'false';
  limit?: number;
  offset?: number;
  reveal?: boolean;
  reason?: string;
}

export interface SmtpSetting {
  id: string;
  name: string | null;
  provider: string;
  host: string | null;
  port: number | null;
  use_tls: boolean;
  username: string | null;
  from_email: string | null;
  from_name: string | null;
  is_default: boolean;
  is_active: boolean;
  has_password: boolean;
  last_tested_at: string | null;
  last_test_ok: boolean | null;
  last_test_error: string | null;
}

export interface AiProvider {
  id: string;
  name: string;
  display_name: string;
  enabled: boolean;
  default_model: string | null;
  notes: string | null;
}

export interface AiModel {
  id: string;
  provider_name: string;
  model_name: string;
  display_name: string | null;
  cost_tier: 'BASIC' | 'PREMIUM';
  max_context_tokens: number | null;
  max_output_tokens: number | null;
  input_cost_per_1k: string | null;
  output_cost_per_1k: string | null;
  enabled: boolean;
  capabilities: Record<string, any> | null;
  notes: string | null;
}

export interface AiRoutingPolicy {
  id: string;
  feature: string;
  primary_provider: string;
  primary_model: string;
  fallback_providers: string[] | null;
  max_tokens: number | null;
  temperature: number | null;
  cost_tier: 'BASIC' | 'PREMIUM';
  enabled: boolean;
}

export interface AiConfigResponse {
  providers: AiProvider[];
  models: AiModel[];
  routingPolicies: AiRoutingPolicy[];
  systemSettings: Array<{ key: string; value: any; description: string | null; updated_at: string }>;
  credentialsConfigured: Record<string, boolean>;
}

export interface AiUsageResponse {
  range: { from: string; to: string };
  totals: {
    requests: number;
    active_users: number;
    tokens_input: string;
    tokens_output: string;
    cost_estimate: string;
    unpriced_requests: number;
  };
  daily: Array<{ day: string; requests: number; tokens: string; cost_estimate: string }>;
  byModel: Array<{
    model: string;
    provider: string;
    requests: number;
    tokens_input: string;
    tokens_output: string;
    cost_estimate: string;
  }>;
  byFeature: Array<{ feature: string; requests: number; tokens: string; cost_estimate: string }>;
}

export interface AiUsageByUser {
  range: { from: string; to: string };
  users: Array<{
    id: string;
    email: string;
    name: string;
    account_type: string;
    subscription_tier: string;
    requests: number;
    tokens: string;
    cost_estimate: string;
    last_request_at: string;
    daily_request_limit: number | null;
    monthly_cost_limit_usd: string | null;
    ai_disabled: boolean | null;
  }>;
}

export interface AuditEntry {
  id: string;
  actor_email: string | null;
  actor_role: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  target_label: string | null;
  outcome: string;
  ip_address: string | null;
  metadata: Record<string, any> | null;
  created_at: string;
}

function toQuery(params: object): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export const adminApi = {
  getOverview(): Promise<AdminOverview> {
    return request('/admin/overview');
  },

  // --- Users ---
  listUsers(filters: AdminUserFilters = {}): Promise<AdminUserListResponse> {
    return request(`/admin/users${toQuery(filters)}`);
  },

  getUser(id: string, opts: { reveal?: boolean; reason?: string } = {}): Promise<AdminUserDetail> {
    return request(`/admin/users/${id}${toQuery(opts)}`);
  },

  createUser(data: {
    email: string;
    name: string;
    accountType: 'parent' | 'student';
    role?: UserRole;
  }): Promise<{ user: AdminUserSummary; invitationSent: boolean }> {
    return request('/admin/users', { method: 'POST', body: JSON.stringify(data) });
  },

  updateUser(
    id: string,
    data: {
      name?: string;
      accountType?: 'parent' | 'student';
      emailVerified?: boolean;
      isActive?: boolean;
      deactivatedReason?: string;
    },
  ): Promise<{ user: AdminUserSummary }> {
    return request(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  },

  changeUserEmail(id: string, email: string): Promise<{ user: AdminUserSummary }> {
    return request(`/admin/users/${id}/email`, { method: 'PATCH', body: JSON.stringify({ email }) });
  },

  sendPasswordReset(id: string): Promise<{ success: boolean }> {
    return request(`/admin/users/${id}/password-reset`, { method: 'POST' });
  },

  forceLogout(id: string): Promise<{ success: boolean }> {
    return request(`/admin/users/${id}/force-logout`, { method: 'POST' });
  },

  unlockUser(id: string): Promise<{ success: boolean }> {
    return request(`/admin/users/${id}/unlock`, { method: 'POST' });
  },

  resetUserMfa(id: string): Promise<{ success: boolean }> {
    return request(`/admin/users/${id}/mfa/reset`, { method: 'POST' });
  },

  changeUserRole(id: string, role: UserRole): Promise<{ user: AdminUserSummary }> {
    return request(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) });
  },

  deactivateUser(id: string, opts: { reason?: string; anonymize?: boolean } = {}): Promise<{ success: boolean }> {
    return request(`/admin/users/${id}${toQuery(opts)}`, { method: 'DELETE' });
  },

  // --- Subscriptions ---
  listSubscriptions(params: { tier?: string; status?: string; q?: string; limit?: number; offset?: number } = {}) {
    return request<{ total: number; subscriptions: Array<Record<string, any>> }>(
      `/admin/subscriptions${toQuery(params)}`,
    );
  },

  getSubscriptionSummary() {
    return request<{
      usersByTier: Array<{ tier: string; count: number }>;
      subscriptionsByStatus: Array<{ status: string; count: number }>;
      newSubscriptions30d: number;
    }>('/admin/subscriptions/summary');
  },

  setUserSubscription(
    userId: string,
    data: { tier: 'free' | 'premium' | 'family'; status?: string; currentPeriodEnd?: string; reason: string },
  ) {
    return request<{ subscription: Record<string, any>; note: string }>(`/admin/subscriptions/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  cancelSubscription(id: string, reason: string) {
    return request<{ subscription: Record<string, any>; note: string }>(`/admin/subscriptions/${id}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  // --- Email / SMTP ---
  getEmailStatus() {
    return request<{
      transport: 'smtp' | 'resend' | 'dev-log';
      smtpHost: string | null;
      fromEmail: string | null;
      encryptionConfigured: boolean;
    }>('/admin/email/status');
  },

  listSmtp(): Promise<{ settings: SmtpSetting[] }> {
    return request('/admin/email/smtp');
  },

  getSmtp(id: string): Promise<{ setting: SmtpSetting }> {
    return request(`/admin/email/smtp/${id}`);
  },

  createSmtp(data: Record<string, unknown>): Promise<{ setting: SmtpSetting }> {
    return request('/admin/email/smtp', { method: 'POST', body: JSON.stringify(data) });
  },

  updateSmtp(id: string, data: Record<string, unknown>): Promise<{ setting: SmtpSetting }> {
    return request(`/admin/email/smtp/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  },

  /** 204 No Content on success — nothing meaningful to return once it's gone. */
  deleteSmtp(id: string): Promise<void> {
    return request(`/admin/email/smtp/${id}`, { method: 'DELETE' });
  },

  testSmtp(id: string, to?: string): Promise<{ success: boolean; mode?: string; error?: string }> {
    return request(`/admin/email/smtp/${id}/test`, { method: 'POST', body: JSON.stringify({ to }) });
  },

  // --- AI ---
  getAiConfig(): Promise<AiConfigResponse> {
    return request('/admin/ai/config');
  },

  updateProvider(name: string, data: Record<string, unknown>): Promise<{ provider: AiProvider }> {
    return request(`/admin/ai/providers/${name}`, { method: 'PATCH', body: JSON.stringify(data) });
  },

  saveModel(data: Record<string, unknown>): Promise<{ model: AiModel }> {
    return request('/admin/ai/models', { method: 'POST', body: JSON.stringify(data) });
  },

  updateModel(id: string, data: Record<string, unknown>): Promise<{ model: AiModel }> {
    return request(`/admin/ai/models/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
  },

  deleteModel(id: string): Promise<void> {
    return request(`/admin/ai/models/${id}`, { method: 'DELETE' });
  },

  saveRouting(feature: string, data: Record<string, unknown>): Promise<{ policy: AiRoutingPolicy }> {
    return request(`/admin/ai/routing/${feature}`, { method: 'PUT', body: JSON.stringify(data) });
  },

  getUsage(params: { from?: string; to?: string } = {}): Promise<AiUsageResponse> {
    return request(`/admin/ai/usage${toQuery(params)}`);
  },

  getUsageByUser(params: { from?: string; to?: string; limit?: number; sort?: string } = {}): Promise<AiUsageByUser> {
    return request(`/admin/ai/usage/users${toQuery(params)}`);
  },

  getUserUsage(id: string, params: { from?: string; to?: string } = {}) {
    return request<{
      totals: Record<string, any>;
      daily: Array<Record<string, any>>;
      byModel: Array<Record<string, any>>;
      recentRequests: Array<Record<string, any>>;
    }>(`/admin/ai/usage/users/${id}${toQuery(params)}`);
  },

  setQuota(userId: string, data: Record<string, unknown>): Promise<{ quota: AdminAiQuota }> {
    return request(`/admin/ai/quotas/${userId}`, { method: 'PUT', body: JSON.stringify(data) });
  },

  clearQuota(userId: string): Promise<void> {
    return request(`/admin/ai/quotas/${userId}`, { method: 'DELETE' });
  },

  setSystemSetting(key: string, value: unknown, description?: string) {
    return request<{ setting: Record<string, any> }>(`/admin/ai/settings/${key}`, {
      method: 'PUT',
      body: JSON.stringify({ value, description }),
    });
  },

  // --- Audit ---
  listAudit(params: { action?: string; targetId?: string; limit?: number; offset?: number } = {}) {
    return request<{ total: number; entries: AuditEntry[] }>(`/admin/audit${toQuery(params)}`);
  },
};
