import { apiClient } from './apiClient';

export interface AiProviderConfig {
  id: string;
  name: string;
  display_name: string;
  enabled: boolean;
  default_model: string | null;
}

export interface AiModelConfig {
  id: string;
  provider_name: string;
  model_name: string;
  cost_tier: 'BASIC' | 'PREMIUM';
  max_context_tokens: number | null;
  enabled: boolean;
  capabilities: Record<string, any> | null;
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

export interface SmtpSetting {
  id: string;
  provider: string;
  host: string | null;
  port: number | null;
  use_tls: boolean;
  username: string | null;
  from_email: string | null;
  is_default: boolean;
  is_active: boolean;
}

export interface AiAdminConfigResponse {
  providers: AiProviderConfig[];
  models: AiModelConfig[];
  routingPolicies: AiRoutingPolicy[];
  smtpSettings: SmtpSetting[];
}

export const aiConfigClient = {
  async getConfig(): Promise<AiAdminConfigResponse> {
    const response = await apiClient.get<AiAdminConfigResponse>('/admin/ai-config');
    return response.data;
  },

  async saveRoutingPolicy(policy: {
    feature: string;
    primaryProvider: string;
    primaryModel: string;
    fallbackProviders?: string[];
    maxTokens?: number;
    temperature?: number;
    costTier?: 'BASIC' | 'PREMIUM';
    enabled?: boolean;
  }): Promise<AiRoutingPolicy> {
    const response = await apiClient.post<{ policy: AiRoutingPolicy }>('/admin/ai-config/routing', policy);
    return response.data.policy;
  },

  async saveSmtpSetting(setting: {
    provider: string;
    host?: string;
    port?: number;
    useTls?: boolean;
    username?: string;
    encryptedPassword?: string;
    fromEmail?: string;
    isDefault?: boolean;
    isActive?: boolean;
  }): Promise<SmtpSetting> {
    const response = await apiClient.post<{ smtp: SmtpSetting }>('/admin/smtp-settings', setting);
    return response.data.smtp;
  },
};

