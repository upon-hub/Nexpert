import React, { useCallback, useEffect, useState } from 'react';
import { Cpu, RefreshCw, Route, Save, Trash2 } from 'lucide-react';
import { adminApi, type AiConfigResponse, type AiModel } from '../../services/adminApi';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Field,
  Spinner,
  errorMessage,
  inputClass,
} from './shared';

const ROUTABLE_FEATURES = ['chat', 'strategic_plan', 'parent_brief', 'vision'];

const BLANK_MODEL = {
  providerName: '',
  modelName: '',
  displayName: '',
  costTier: 'BASIC' as 'BASIC' | 'PREMIUM',
  maxContextTokens: '',
  maxOutputTokens: '',
  inputCostPer1k: '',
  outputCostPer1k: '',
  notes: '',
};

/** Providers, models and per-feature routing — the "which model do we use" surface. */
export function AiTab({ canWrite }: { canWrite: boolean }) {
  const [config, setConfig] = useState<AiConfigResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [modelForm, setModelForm] = useState({ ...BLANK_MODEL });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminApi.getAiConfig();
      setConfig(data);
      setModelForm((prev) => ({ ...prev, providerName: prev.providerName || data.providers[0]?.name || '' }));
    } catch (err) {
      setError(errorMessage(err, 'Could not load AI configuration.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (label: string, action: () => Promise<unknown>, message: string) => {
    setBusy(label);
    setError(null);
    setNotice(null);
    try {
      await action();
      setNotice(message);
      await load();
    } catch (err) {
      setError(errorMessage(err, 'That change was rejected.'));
    } finally {
      setBusy(null);
    }
  };

  if (loading && !config) return <Spinner />;
  if (!config) return <ErrorNote message={error ?? 'No configuration available.'} />;

  const enabledModels = config.models.filter((m) => m.enabled);

  return (
    <div className="space-y-4">
      <ErrorNote message={error} />
      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</div>
      )}

      <Card
        title="Providers"
        subtitle="API keys stay in the environment. This controls whether a provider may be routed to."
        actions={
          <Button onClick={load} loading={loading}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        }
      >
        <div className="grid gap-2 sm:grid-cols-2">
          {config.providers.map((p) => {
            const hasKey = config.credentialsConfigured[p.name];
            return (
              <div key={p.id} className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-medium text-slate-900">{p.display_name}</div>
                  <div className="flex items-center gap-1.5">
                    <Badge tone={hasKey ? 'green' : 'amber'}>{hasKey ? 'key present' : 'no key'}</Badge>
                    {canWrite ? (
                      <Button
                        size="xs"
                        loading={busy === `provider-${p.name}`}
                        onClick={() =>
                          run(
                            `provider-${p.name}`,
                            () => adminApi.updateProvider(p.name, { enabled: !p.enabled }),
                            `${p.display_name} ${p.enabled ? 'disabled' : 'enabled'}.`,
                          )
                        }
                      >
                        {p.enabled ? 'Disable' : 'Enable'}
                      </Button>
                    ) : (
                      <Badge tone={p.enabled ? 'green' : 'slate'}>{p.enabled ? 'enabled' : 'disabled'}</Badge>
                    )}
                  </div>
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Default model: {p.default_model || 'not set'}
                  {!hasKey && ' · add the API key to the environment before routing to it'}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card title="Models" subtitle="Register the models the platform may use, with the rates used for cost estimates.">
        {config.models.length === 0 ? (
          <EmptyState message="No models registered yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="py-2 pr-3 font-medium">Model</th>
                  <th className="py-2 pr-3 font-medium">Provider</th>
                  <th className="py-2 pr-3 font-medium">Tier</th>
                  <th className="py-2 pr-3 font-medium">Context</th>
                  <th className="py-2 pr-3 font-medium">$ / 1k in</th>
                  <th className="py-2 pr-3 font-medium">$ / 1k out</th>
                  <th className="py-2 pr-3 font-medium">State</th>
                  <th className="py-2 pr-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {config.models.map((model) => (
                  <ModelRow
                    key={model.id}
                    model={model}
                    canWrite={canWrite}
                    busy={busy}
                    onToggle={() =>
                      run(
                        `model-${model.id}`,
                        () => adminApi.updateModel(model.id, { enabled: !model.enabled }),
                        `${model.model_name} ${model.enabled ? 'disabled' : 'enabled'}.`,
                      )
                    }
                    onDelete={() =>
                      run(`model-del-${model.id}`, () => adminApi.deleteModel(model.id), `${model.model_name} removed.`)
                    }
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {canWrite && (
          <form
            className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3"
            onSubmit={(e) => {
              e.preventDefault();
              run(
                'model-create',
                async () => {
                  await adminApi.saveModel({
                    providerName: modelForm.providerName,
                    modelName: modelForm.modelName,
                    displayName: modelForm.displayName || undefined,
                    costTier: modelForm.costTier,
                    maxContextTokens: modelForm.maxContextTokens ? Number(modelForm.maxContextTokens) : null,
                    maxOutputTokens: modelForm.maxOutputTokens ? Number(modelForm.maxOutputTokens) : null,
                    inputCostPer1k: modelForm.inputCostPer1k ? Number(modelForm.inputCostPer1k) : null,
                    outputCostPer1k: modelForm.outputCostPer1k ? Number(modelForm.outputCostPer1k) : null,
                    notes: modelForm.notes || null,
                  });
                  setModelForm({ ...BLANK_MODEL, providerName: modelForm.providerName });
                },
                'Model saved.',
              );
            }}
          >
            <Field label="Provider">
              <select
                required
                value={modelForm.providerName}
                onChange={(e) => setModelForm({ ...modelForm, providerName: e.target.value })}
                className={inputClass}
              >
                {config.providers.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.display_name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Model id">
              <input
                required
                value={modelForm.modelName}
                onChange={(e) => setModelForm({ ...modelForm, modelName: e.target.value })}
                placeholder="gemini-2.0-flash"
                className={inputClass}
              />
            </Field>
            <Field label="Display name">
              <input
                value={modelForm.displayName}
                onChange={(e) => setModelForm({ ...modelForm, displayName: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Cost tier">
              <select
                value={modelForm.costTier}
                onChange={(e) => setModelForm({ ...modelForm, costTier: e.target.value as any })}
                className={inputClass}
              >
                <option value="BASIC">Basic</option>
                <option value="PREMIUM">Premium</option>
              </select>
            </Field>
            <Field label="Max context tokens">
              <input
                type="number"
                value={modelForm.maxContextTokens}
                onChange={(e) => setModelForm({ ...modelForm, maxContextTokens: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Max output tokens">
              <input
                type="number"
                value={modelForm.maxOutputTokens}
                onChange={(e) => setModelForm({ ...modelForm, maxOutputTokens: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Input $ / 1k tokens">
              <input
                type="number"
                step="0.000001"
                value={modelForm.inputCostPer1k}
                onChange={(e) => setModelForm({ ...modelForm, inputCostPer1k: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Output $ / 1k tokens">
              <input
                type="number"
                step="0.000001"
                value={modelForm.outputCostPer1k}
                onChange={(e) => setModelForm({ ...modelForm, outputCostPer1k: e.target.value })}
                className={inputClass}
              />
            </Field>
            <div className="flex items-end justify-end">
              <Button type="submit" variant="primary" loading={busy === 'model-create'}>
                <Cpu className="h-3.5 w-3.5" />
                Save model
              </Button>
            </div>
          </form>
        )}
      </Card>

      <Card title="Routing" subtitle="Which model each feature calls, and the ceiling it may use.">
        <div className="space-y-2">
          {ROUTABLE_FEATURES.map((feature) => (
            <RoutingRow
              key={feature}
              feature={feature}
              policy={config.routingPolicies.find((p) => p.feature === feature) ?? null}
              models={enabledModels}
              canWrite={canWrite}
              busy={busy === `route-${feature}`}
              onSave={(payload) =>
                run(`route-${feature}`, () => adminApi.saveRouting(feature, payload), `Routing for ${feature} updated.`)
              }
            />
          ))}
        </div>
      </Card>
    </div>
  );
}

function ModelRow({
  model,
  canWrite,
  busy,
  onToggle,
  onDelete,
}: {
  model: AiModel;
  canWrite: boolean;
  busy: string | null;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <tr className="hover:bg-slate-50">
      <td className="py-2 pr-3">
        <div className="text-slate-900">{model.display_name || model.model_name}</div>
        <div className="font-mono text-xs text-slate-400">{model.model_name}</div>
      </td>
      <td className="py-2 pr-3 text-slate-600">{model.provider_name}</td>
      <td className="py-2 pr-3">
        <Badge tone={model.cost_tier === 'PREMIUM' ? 'indigo' : 'slate'}>{model.cost_tier}</Badge>
      </td>
      <td className="py-2 pr-3 text-slate-600">{model.max_context_tokens?.toLocaleString() ?? '—'}</td>
      <td className="py-2 pr-3 text-slate-600">{model.input_cost_per_1k ?? '—'}</td>
      <td className="py-2 pr-3 text-slate-600">{model.output_cost_per_1k ?? '—'}</td>
      <td className="py-2 pr-3">
        <Badge tone={model.enabled ? 'green' : 'slate'}>{model.enabled ? 'enabled' : 'disabled'}</Badge>
      </td>
      <td className="py-2 pr-3 text-right">
        {canWrite && (
          <div className="flex justify-end gap-1.5">
            <Button size="xs" loading={busy === `model-${model.id}`} onClick={onToggle}>
              {model.enabled ? 'Disable' : 'Enable'}
            </Button>
            <Button size="xs" variant="danger" loading={busy === `model-del-${model.id}`} onClick={onDelete}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </td>
    </tr>
  );
}

function RoutingRow({
  feature,
  policy,
  models,
  canWrite,
  busy,
  onSave,
}: {
  feature: string;
  policy: AiConfigResponse['routingPolicies'][number] | null;
  models: AiModel[];
  canWrite: boolean;
  busy: boolean;
  onSave: (payload: Record<string, unknown>) => void;
}) {
  const [selected, setSelected] = useState(
    policy ? `${policy.primary_provider}:${policy.primary_model}` : '',
  );
  const [maxTokens, setMaxTokens] = useState(policy?.max_tokens ? String(policy.max_tokens) : '');
  const [temperature, setTemperature] = useState(policy?.temperature != null ? String(policy.temperature) : '');

  useEffect(() => {
    setSelected(policy ? `${policy.primary_provider}:${policy.primary_model}` : '');
    setMaxTokens(policy?.max_tokens ? String(policy.max_tokens) : '');
    setTemperature(policy?.temperature != null ? String(policy.temperature) : '');
  }, [policy]);

  const save = () => {
    const [primaryProvider, primaryModel] = selected.split(':');
    if (!primaryProvider || !primaryModel) return;
    onSave({
      primaryProvider,
      primaryModel,
      maxTokens: maxTokens ? Number(maxTokens) : null,
      temperature: temperature ? Number(temperature) : null,
      enabled: true,
    });
  };

  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[140px]">
          <div className="flex items-center gap-1.5 text-sm font-medium capitalize text-slate-900">
            <Route className="h-3.5 w-3.5 text-indigo-600" />
            {feature.replace('_', ' ')}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">
            {policy ? `${policy.primary_provider} · ${policy.primary_model}` : 'no policy — env defaults apply'}
          </div>
        </div>

        {canWrite && (
          <>
            <Field label="Model">
              <select value={selected} onChange={(e) => setSelected(e.target.value)} className={inputClass}>
                <option value="">Select a model…</option>
                {models.map((m) => (
                  <option key={m.id} value={`${m.provider_name}:${m.model_name}`}>
                    {m.provider_name} · {m.display_name || m.model_name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Max tokens">
              <input
                type="number"
                value={maxTokens}
                onChange={(e) => setMaxTokens(e.target.value)}
                className={`${inputClass} w-28`}
              />
            </Field>
            <Field label="Temperature">
              <input
                type="number"
                step="0.1"
                min="0"
                max="2"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                className={`${inputClass} w-24`}
              />
            </Field>
            <Button variant="primary" size="xs" disabled={!selected} loading={busy} onClick={save}>
              <Save className="h-3.5 w-3.5" />
              Save
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default AiTab;
