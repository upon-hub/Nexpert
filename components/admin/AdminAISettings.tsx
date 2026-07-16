import React, { useEffect, useState } from 'react';
import { Settings, RefreshCw, Save, AlertCircle, Server, Mail } from 'lucide-react';
import { aiConfigClient, AiAdminConfigResponse, AiRoutingPolicy } from '../../services/aiConfigClient';

export const AdminAISettings: React.FC = () => {
  const [config, setConfig] = useState<AiAdminConfigResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savingFeature, setSavingFeature] = useState<string | null>(null);

  const loadConfig = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await aiConfigClient.getConfig();
      setConfig(data);
    } catch (err: any) {
      console.error('Failed to load AI config', err);
      setError('Failed to load AI configuration. Please try again or contact support.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleSaveRouting = async (feature: string) => {
    if (!config) return;
    const policy = config.routingPolicies.find((p) => p.feature === feature);
    const defaultProvider = config.providers.find((p) => p.enabled);

    if (!policy && !defaultProvider) {
      setError('No enabled providers available to save routing policy.');
      return;
    }

    setSavingFeature(feature);
    setError(null);

    try {
      const toSave =
        policy ||
        ({
          feature,
          primaryProvider: defaultProvider!.name,
          primaryModel: defaultProvider!.default_model || 'auto',
          fallbackProviders: [],
          maxTokens: null,
          temperature: null,
          costTier: 'BASIC',
          enabled: true,
        } as any);

      const updated = await aiConfigClient.saveRoutingPolicy({
        feature: toSave.feature,
        primaryProvider: toSave.primaryProvider,
        primaryModel: toSave.primaryModel,
        fallbackProviders: toSave.fallbackProviders || [],
        maxTokens: toSave.maxTokens || undefined,
        temperature: toSave.temperature || undefined,
        costTier: toSave.costTier as 'BASIC' | 'PREMIUM',
        enabled: toSave.enabled,
      });

      setConfig({
        ...config,
        routingPolicies: [
          ...config.routingPolicies.filter((p) => p.feature !== feature),
          updated,
        ],
      });
    } catch (err: any) {
      console.error('Failed to save routing policy', err);
      setError('Failed to save routing policy. Please try again.');
    } finally {
      setSavingFeature(null);
    }
  };

  if (isLoading && !config) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="w-6 h-6 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">AI & SMTP Configuration</h1>
            <p className="text-sm text-slate-500">
              Manage AI providers, routing policies, and email delivery settings. Only admins can access this page.
            </p>
          </div>
        </div>
        <button
          onClick={loadConfig}
          className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-slate-200 hover:bg-slate-50"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {config && (
        <div className="space-y-6">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Server className="w-4 h-4 text-indigo-600" />
              AI Providers
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {config.providers.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-lg border border-slate-200 bg-white flex flex-col gap-1 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-900">{p.display_name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs ${
                        p.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {p.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                  <div className="text-slate-500">Key in env: {p.name.toUpperCase()}_API_KEY</div>
                  {p.default_model && (
                    <div className="text-slate-500">Default model: {p.default_model}</div>
                  )}
                </div>
              ))}
              {config.providers.length === 0 && (
                <p className="text-sm text-slate-500">
                  No providers configured yet. Models configured via environment variables will still be available.
                </p>
              )}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Settings className="w-4 h-4 text-indigo-600" />
              Routing Policies
            </h2>
            <div className="space-y-3">
              {['chat', 'strategic_plan'].map((feature) => {
                const policy = config.routingPolicies.find((p) => p.feature === feature);
                return (
                  <div
                    key={feature}
                    className="p-4 rounded-lg border border-slate-200 bg-white flex items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <div className="font-medium text-slate-900 capitalize">{feature.replace('_', ' ')}</div>
                      {policy ? (
                        <div className="text-slate-500">
                          {policy.primary_provider} · {policy.primary_model} · {policy.cost_tier}
                        </div>
                      ) : (
                        <div className="text-slate-500">
                          No explicit policy. Default provider selection logic will be used.
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleSaveRouting(feature)}
                      disabled={savingFeature === feature}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs hover:bg-indigo-700 disabled:opacity-60"
                    >
                      <Save className="w-3 h-3" />
                      {policy ? 'Update Policy' : 'Create Policy'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-600" />
              SMTP Settings
            </h2>
            {config.smtpSettings.length === 0 ? (
              <p className="text-sm text-slate-500">
                Email is currently delivered via Resend API and environment variables. You can add SMTP providers
                via the backend API when ready to migrate.
              </p>
            ) : (
              <div className="space-y-2 text-sm">
                {config.smtpSettings.map((s) => (
                  <div
                    key={s.id}
                    className="p-3 rounded-lg border border-slate-200 bg-white flex items-center justify-between"
                  >
                    <div>
                      <div className="font-medium text-slate-900">{s.provider}</div>
                      <div className="text-slate-500 text-xs">
                        {s.host}:{s.port} · {s.username || 'no auth'} · from {s.from_email || 'not set'}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {s.is_default && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] bg-indigo-50 text-indigo-700">
                          Default
                        </span>
                      )}
                      {s.is_active && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] bg-emerald-50 text-emerald-700">
                          Active
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

export default AdminAISettings;

