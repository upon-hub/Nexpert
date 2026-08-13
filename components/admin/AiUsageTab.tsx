import React, { useCallback, useEffect, useState } from 'react';
import { Gauge, RefreshCw, Save } from 'lucide-react';
import { adminApi, type AiUsageByUser, type AiUsageResponse } from '../../services/adminApi';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Field,
  Spinner,
  Stat,
  errorMessage,
  formatDate,
  formatNumber,
  formatUsd,
  inputClass,
} from './shared';

const RANGES = [
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 30 days', days: 30 },
  { label: 'Last 90 days', days: 90 },
];

/** Token and cost reporting: platform-wide, by model, and per user. */
export function AiUsageTab({ canWrite }: { canWrite: boolean }) {
  const [days, setDays] = useState(30);
  const [usage, setUsage] = useState<AiUsageResponse | null>(null);
  const [byUser, setByUser] = useState<AiUsageByUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quotaFor, setQuotaFor] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    try {
      const [totals, users] = await Promise.all([
        adminApi.getUsage({ from }),
        adminApi.getUsageByUser({ from, limit: 25, sort: 'cost' }),
      ]);
      setUsage(totals);
      setByUser(users);
    } catch (err) {
      setError(errorMessage(err, 'Could not load AI usage.'));
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading && !usage) return <Spinner />;

  const totals = usage?.totals;
  const peakDay = usage?.daily.reduce(
    (best, day) => (Number(day.cost_estimate) > Number(best?.cost_estimate ?? -1) ? day : best),
    usage.daily[0],
  );

  return (
    <div className="space-y-4">
      <ErrorNote message={error} />

      <div className="flex flex-wrap items-center gap-2">
        {RANGES.map((range) => (
          <Button
            key={range.days}
            variant={days === range.days ? 'primary' : 'secondary'}
            size="xs"
            onClick={() => setDays(range.days)}
          >
            {range.label}
          </Button>
        ))}
        <Button size="xs" onClick={load} loading={loading}>
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      {totals && (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Requests" value={formatNumber(totals.requests)} hint={`${formatNumber(totals.active_users)} active users`} />
          <Stat
            label="Tokens"
            value={formatNumber(Number(totals.tokens_input) + Number(totals.tokens_output))}
            hint={`${formatNumber(totals.tokens_input)} in · ${formatNumber(totals.tokens_output)} out`}
          />
          <Stat
            label="Estimated cost"
            value={formatUsd(totals.cost_estimate)}
            hint={
              totals.unpriced_requests > 0
                ? `${formatNumber(totals.unpriced_requests)} requests have no price on file`
                : 'all requests priced'
            }
          />
          <Stat
            label="Peak day"
            value={peakDay ? formatUsd(peakDay.cost_estimate) : '—'}
            hint={peakDay ? formatDate(peakDay.day) : undefined}
          />
        </div>
      )}

      <Card title="By model">
        {!usage || usage.byModel.length === 0 ? (
          <EmptyState message="No AI requests in this window." />
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="py-2 pr-3 font-medium">Model</th>
                <th className="py-2 pr-3 font-medium">Requests</th>
                <th className="py-2 pr-3 font-medium">Input tokens</th>
                <th className="py-2 pr-3 font-medium">Output tokens</th>
                <th className="py-2 pr-3 font-medium">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usage.byModel.map((row) => (
                <tr key={row.model} className="hover:bg-slate-50">
                  <td className="py-2 pr-3 font-mono text-xs text-slate-700">{row.model}</td>
                  <td className="py-2 pr-3">{formatNumber(row.requests)}</td>
                  <td className="py-2 pr-3">{formatNumber(row.tokens_input)}</td>
                  <td className="py-2 pr-3">{formatNumber(row.tokens_output)}</td>
                  <td className="py-2 pr-3">{formatUsd(row.cost_estimate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Card title="By feature">
        {!usage || usage.byFeature.length === 0 ? (
          <EmptyState message="No AI requests in this window." />
        ) : (
          <div className="flex flex-wrap gap-2">
            {usage.byFeature.map((row) => (
              <div key={row.feature} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                <div className="font-medium capitalize text-slate-900">{row.feature.replace('_', ' ')}</div>
                <div className="text-xs text-slate-500">
                  {formatNumber(row.requests)} requests · {formatNumber(row.tokens)} tokens · {formatUsd(row.cost_estimate)}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Heaviest users" subtitle="Identifiers are masked; open the account in Users to see more.">
        {!byUser || byUser.users.length === 0 ? (
          <EmptyState message="No per-user usage in this window." />
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="py-2 pr-3 font-medium">User</th>
                <th className="py-2 pr-3 font-medium">Tier</th>
                <th className="py-2 pr-3 font-medium">Requests</th>
                <th className="py-2 pr-3 font-medium">Tokens</th>
                <th className="py-2 pr-3 font-medium">Cost</th>
                <th className="py-2 pr-3 font-medium">Limits</th>
                <th className="py-2 pr-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {byUser.users.map((row) => (
                <React.Fragment key={row.id}>
                  <tr className="hover:bg-slate-50">
                    <td className="py-2 pr-3">
                      <div className="text-slate-900">{row.name}</div>
                      <div className="font-mono text-xs text-slate-400">{row.email}</div>
                    </td>
                    <td className="py-2 pr-3">
                      <Badge tone={row.subscription_tier === 'free' ? 'slate' : 'green'}>{row.subscription_tier}</Badge>
                    </td>
                    <td className="py-2 pr-3">{formatNumber(row.requests)}</td>
                    <td className="py-2 pr-3">{formatNumber(row.tokens)}</td>
                    <td className="py-2 pr-3">{formatUsd(row.cost_estimate)}</td>
                    <td className="py-2 pr-3 text-xs text-slate-500">
                      {row.ai_disabled ? (
                        <Badge tone="red">AI off</Badge>
                      ) : row.daily_request_limit || row.monthly_cost_limit_usd ? (
                        <>
                          {row.daily_request_limit ? `${row.daily_request_limit}/day` : ''}
                          {row.monthly_cost_limit_usd ? ` · $${row.monthly_cost_limit_usd}/mo` : ''}
                        </>
                      ) : (
                        'tier default'
                      )}
                    </td>
                    <td className="py-2 pr-3 text-right">
                      {canWrite && (
                        <Button size="xs" onClick={() => setQuotaFor(quotaFor === row.id ? null : row.id)}>
                          <Gauge className="h-3.5 w-3.5" />
                          Quota
                        </Button>
                      )}
                    </td>
                  </tr>
                  {quotaFor === row.id && (
                    <tr>
                      <td colSpan={7} className="bg-slate-50 px-3 py-3">
                        <QuotaEditor
                          userId={row.id}
                          initial={{
                            dailyRequestLimit: row.daily_request_limit,
                            monthlyCostLimitUsd: row.monthly_cost_limit_usd,
                            aiDisabled: Boolean(row.ai_disabled),
                          }}
                          onDone={() => {
                            setQuotaFor(null);
                            load();
                          }}
                        />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}

function QuotaEditor({
  userId,
  initial,
  onDone,
}: {
  userId: string;
  initial: { dailyRequestLimit: number | null; monthlyCostLimitUsd: string | null; aiDisabled: boolean };
  onDone: () => void;
}) {
  const [daily, setDaily] = useState(initial.dailyRequestLimit != null ? String(initial.dailyRequestLimit) : '');
  const [monthlyCost, setMonthlyCost] = useState(initial.monthlyCostLimitUsd ?? '');
  const [disabled, setDisabled] = useState(initial.aiDisabled);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await adminApi.setQuota(userId, {
        dailyRequestLimit: daily ? Number(daily) : null,
        monthlyCostLimitUsd: monthlyCost ? Number(monthlyCost) : null,
        aiDisabled: disabled,
      });
      onDone();
    } catch (err) {
      setError(errorMessage(err, 'Could not save the quota.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <ErrorNote message={error} />
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Daily requests" hint="Blank = tier default">
          <input value={daily} onChange={(e) => setDaily(e.target.value)} type="number" className={`${inputClass} w-28`} />
        </Field>
        <Field label="Monthly cost cap (USD)" hint="Blank = uncapped">
          <input
            value={monthlyCost}
            onChange={(e) => setMonthlyCost(e.target.value)}
            type="number"
            step="0.01"
            className={`${inputClass} w-32`}
          />
        </Field>
        <label className="flex items-center gap-2 pb-1.5 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={disabled}
            onChange={(e) => setDisabled(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600"
          />
          Disable AI for this account
        </label>
        <Button variant="primary" size="xs" loading={saving} onClick={save}>
          <Save className="h-3.5 w-3.5" />
          Save
        </Button>
        <Button size="xs" onClick={() => adminApi.clearQuota(userId).then(onDone)}>
          Clear override
        </Button>
      </div>
    </div>
  );
}

export default AiUsageTab;
