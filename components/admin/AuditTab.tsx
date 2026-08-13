import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { adminApi, type AuditEntry } from '../../services/adminApi';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Field,
  Spinner,
  errorMessage,
  formatDateTime,
  formatNumber,
  inputClass,
} from './shared';

const PAGE_SIZE = 50;

const NOTABLE_ACTIONS = [
  'user.pii_revealed',
  'user.created',
  'user.updated',
  'user.role_changed',
  'user.deactivated',
  'user.anonymized',
  'user.mfa_reset',
  'user.sessions_revoked',
  'subscription.overridden',
  'smtp.created',
  'smtp.updated',
  'ai.routing_updated',
  'ai.quota_updated',
  'admin.access_denied',
];

function toneFor(entry: AuditEntry) {
  if (entry.outcome !== 'success') return 'red' as const;
  if (entry.action.includes('pii') || entry.action.includes('anonymized')) return 'amber' as const;
  return 'slate' as const;
}

/** The record of who did what. Read-only by design — entries are never edited. */
export function AuditTab() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [action, setAction] = useState('');
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminApi.listAudit({ action: action || undefined, limit: PAGE_SIZE, offset });
      setEntries(data.entries);
      setTotal(data.total);
    } catch (err) {
      setError(errorMessage(err, 'Could not load the audit log.'));
    } finally {
      setLoading(false);
    }
  }, [action, offset]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Card
      title="Audit log"
      subtitle={`${formatNumber(total)} entries · every admin change and every unmasking of personal data`}
      actions={
        <Button onClick={load} loading={loading}>
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      }
    >
      <ErrorNote message={error} />

      <div className="mb-3 max-w-xs">
        <Field label="Action">
          <select
            className={inputClass}
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setOffset(0);
            }}
          >
            <option value="">All actions</option>
            {NOTABLE_ACTIONS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {loading && entries.length === 0 ? (
        <Spinner />
      ) : entries.length === 0 ? (
        <EmptyState message="Nothing recorded yet." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="py-2 pr-3 font-medium">When</th>
                <th className="py-2 pr-3 font-medium">Actor</th>
                <th className="py-2 pr-3 font-medium">Action</th>
                <th className="py-2 pr-3 font-medium">Target</th>
                <th className="py-2 pr-3 font-medium">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map((entry) => (
                <tr key={entry.id} className="align-top hover:bg-slate-50">
                  <td className="whitespace-nowrap py-2 pr-3 text-xs text-slate-500">
                    {formatDateTime(entry.created_at)}
                  </td>
                  <td className="py-2 pr-3">
                    <div className="font-mono text-xs text-slate-600">{entry.actor_email ?? 'system'}</div>
                    {entry.actor_role && <div className="text-xs text-slate-400">{entry.actor_role}</div>}
                  </td>
                  <td className="py-2 pr-3">
                    <Badge tone={toneFor(entry)}>{entry.action}</Badge>
                  </td>
                  <td className="py-2 pr-3 text-xs text-slate-600">
                    {entry.target_type && <div>{entry.target_type}</div>}
                    <div className="font-mono text-slate-400">{entry.target_label ?? entry.target_id ?? '—'}</div>
                  </td>
                  <td className="py-2 pr-3 text-xs text-slate-500">
                    {entry.metadata ? (
                      <code className="break-all">{JSON.stringify(entry.metadata)}</code>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > PAGE_SIZE && (
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>
            {offset + 1}–{Math.min(offset + PAGE_SIZE, total)} of {formatNumber(total)}
          </span>
          <div className="flex gap-2">
            <Button size="xs" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>
              Previous
            </Button>
            <Button size="xs" disabled={offset + PAGE_SIZE >= total} onClick={() => setOffset(offset + PAGE_SIZE)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

export default AuditTab;
