import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Save } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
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
  inputClass,
} from './shared';

/**
 * Subscription overrides. These change the local entitlement only — billing
 * still lives at Stripe/PayPal, which the copy below says out loud so nobody
 * assumes a comp here stops a charge.
 */
export function SubscriptionsTab({ canWrite }: { canWrite: boolean }) {
  const [summary, setSummary] = useState<Awaited<ReturnType<typeof adminApi.getSubscriptionSummary>> | null>(null);
  const [rows, setRows] = useState<Array<Record<string, any>>>([]);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState<{ tier?: string; status?: string; q?: string }>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [summaryData, list] = await Promise.all([
        adminApi.getSubscriptionSummary(),
        adminApi.listSubscriptions({ ...filters, limit: 50 }),
      ]);
      setSummary(summaryData);
      setRows(list.subscriptions);
      setTotal(list.total);
    } catch (err) {
      setError(errorMessage(err, 'Could not load subscriptions.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading && !summary) return <Spinner />;

  return (
    <div className="space-y-4">
      <ErrorNote message={error} />
      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</div>
      )}

      {summary && (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {summary.usersByTier.map((row) => (
            <Stat key={row.tier} label={`${row.tier} users`} value={formatNumber(row.count)} />
          ))}
          <Stat label="New subscriptions (30d)" value={formatNumber(summary.newSubscriptions30d)} />
        </div>
      )}

      <Card
        title="Subscriptions"
        subtitle={`${formatNumber(total)} records`}
        actions={
          <Button onClick={load} loading={loading}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        }
      >
        <div className="mb-3 flex flex-wrap items-end gap-2">
          <Field label="Tier">
            <select
              className={inputClass}
              value={filters.tier ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, tier: e.target.value || undefined }))}
            >
              <option value="">All</option>
              <option value="free">Free</option>
              <option value="premium">Premium</option>
              <option value="family">Family</option>
            </select>
          </Field>
          <Field label="Status">
            <select
              className={inputClass}
              value={filters.status ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value || undefined }))}
            >
              <option value="">All</option>
              <option value="active">Active</option>
              <option value="trial">Trial</option>
              <option value="past_due">Past due</option>
              <option value="cancelled">Cancelled</option>
              <option value="expired">Expired</option>
            </select>
          </Field>
        </div>

        {rows.length === 0 ? (
          <EmptyState message="No subscriptions match these filters." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="py-2 pr-3 font-medium">User</th>
                  <th className="py-2 pr-3 font-medium">Tier</th>
                  <th className="py-2 pr-3 font-medium">Status</th>
                  <th className="py-2 pr-3 font-medium">Period ends</th>
                  <th className="py-2 pr-3 font-medium">Provider</th>
                  <th className="py-2 pr-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <React.Fragment key={row.id}>
                    <tr className="hover:bg-slate-50">
                      <td className="py-2 pr-3">
                        <div className="text-slate-900">{row.name}</div>
                        <div className="font-mono text-xs text-slate-400">{row.email}</div>
                      </td>
                      <td className="py-2 pr-3">
                        <Badge tone={row.tier === 'free' ? 'slate' : 'green'}>{row.tier}</Badge>
                      </td>
                      <td className="py-2 pr-3">
                        <Badge tone={row.status === 'active' ? 'green' : row.status === 'past_due' ? 'amber' : 'slate'}>
                          {row.status}
                        </Badge>
                      </td>
                      <td className="py-2 pr-3 text-xs text-slate-500">{formatDate(row.current_period_end)}</td>
                      <td className="py-2 pr-3 text-xs text-slate-500">
                        {row.stripe_subscription_id ? 'Stripe' : 'manual'}
                      </td>
                      <td className="py-2 pr-3 text-right">
                        {canWrite && (
                          <Button size="xs" onClick={() => setEditing(editing === row.user_id ? null : row.user_id)}>
                            Override
                          </Button>
                        )}
                      </td>
                    </tr>
                    {editing === row.user_id && (
                      <tr>
                        <td colSpan={6} className="bg-slate-50 px-3 py-3">
                          <OverrideEditor
                            userId={row.user_id}
                            currentTier={row.tier}
                            onDone={(message) => {
                              setEditing(null);
                              setNotice(message);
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
          </div>
        )}
      </Card>
    </div>
  );
}

function OverrideEditor({
  userId,
  currentTier,
  onDone,
}: {
  userId: string;
  currentTier: string;
  onDone: (message: string) => void;
}) {
  const [tier, setTier] = useState(currentTier);
  const [endsAt, setEndsAt] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const result = await adminApi.setUserSubscription(userId, {
        tier: tier as 'free' | 'premium' | 'family',
        currentPeriodEnd: endsAt ? new Date(endsAt).toISOString() : undefined,
        reason,
      });
      onDone(result.note);
    } catch (err) {
      setError(errorMessage(err, 'Could not apply the override.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <ErrorNote message={error} />
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Tier">
          <select value={tier} onChange={(e) => setTier(e.target.value)} className={inputClass}>
            <option value="free">Free</option>
            <option value="premium">Premium</option>
            <option value="family">Family</option>
          </select>
        </Field>
        <Field label="Ends" hint="Blank = open-ended">
          <input type="date" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Reason" hint="Recorded in the audit log">
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="pilot school comp"
            className={`${inputClass} w-64`}
          />
        </Field>
        <Button variant="primary" size="xs" loading={saving} disabled={reason.trim().length < 3} onClick={save}>
          <Save className="h-3.5 w-3.5" />
          Apply
        </Button>
      </div>
      <p className="mt-2 text-xs text-slate-400">
        Entitlement only — this does not create, change or refund anything at Stripe or PayPal.
      </p>
    </div>
  );
}

export default SubscriptionsTab;
