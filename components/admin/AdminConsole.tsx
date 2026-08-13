import React, { useEffect, useState } from 'react';
import {
  Activity,
  CreditCard,
  Cpu,
  Mail,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { adminApi, type AdminOverview } from '../../services/adminApi';
import { Badge, Card, ErrorNote, Spinner, Stat, errorMessage, formatNumber, formatUsd } from './shared';
import { UsersTab } from './UsersTab';
import { SubscriptionsTab } from './SubscriptionsTab';
import { EmailTab } from './EmailTab';
import { AiTab } from './AiTab';
import { AiUsageTab } from './AiUsageTab';
import { AuditTab } from './AuditTab';

type TabId = 'overview' | 'users' | 'subscriptions' | 'email' | 'ai' | 'usage' | 'audit';

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
  { id: 'email', label: 'Email & SMTP', icon: Mail },
  { id: 'ai', label: 'AI models', icon: Cpu },
  { id: 'usage', label: 'AI usage', icon: Activity },
  { id: 'audit', label: 'Audit log', icon: ScrollText },
];

/**
 * System administration console.
 *
 * Access is decided server-side on every request; this only decides what to
 * render. `support` sees read-only views, `admin` can change things, and
 * `superadmin` additionally manages roles and erasure.
 */
export function AdminConsole({ onExit }: { onExit?: () => void }) {
  const { user, role } = useAuth();
  const [tab, setTab] = useState<TabId>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mfaRequired, setMfaRequired] = useState(false);
  const [loading, setLoading] = useState(true);

  const canWrite = role === 'admin' || role === 'superadmin';

  useEffect(() => {
    let cancelled = false;
    adminApi
      .getOverview()
      .then((data) => {
        if (!cancelled) setOverview(data);
      })
      .catch((err: any) => {
        if (cancelled) return;
        if (err?.data?.code === 'mfa_enrollment_required' || err?.data?.code === 'mfa_required') {
          setMfaRequired(true);
        } else {
          setError(errorMessage(err, 'Could not load the admin overview.'));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <Spinner />;

  if (mfaRequired) {
    return (
      <div className="mx-auto max-w-2xl p-4">
        <Card title="Two-factor authentication required">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
            <div className="text-sm text-slate-600">
              <p>
                Admin accounts must be protected by a second factor, and this session was not verified with one.
              </p>
              <p className="mt-2">
                Set one up on the{' '}
                <a href="/security" className="font-medium text-indigo-600 hover:underline">
                  account security page
                </a>
                , then sign in again.
              </p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl p-4">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-medium text-slate-900">System administration</h1>
            <p className="text-sm text-slate-500">
              Signed in as {user?.email} · <Badge tone={role === 'support' ? 'amber' : 'indigo'}>{role}</Badge>
              {!canWrite && <span className="ml-1 text-xs">read-only</span>}
            </p>
          </div>
        </div>
        {onExit && (
          <button onClick={onExit} className="text-sm font-medium text-slate-500 hover:text-slate-700">
            Back to app
          </button>
        )}
      </header>

      <nav className="mb-4 flex flex-wrap gap-1 border-b border-slate-200">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm transition-colors ${
              tab === id
                ? 'border-indigo-600 font-medium text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </nav>

      <ErrorNote message={error} />

      {tab === 'overview' && overview && <Overview data={overview} />}
      {tab === 'users' && <UsersTab currentRole={role} />}
      {tab === 'subscriptions' && <SubscriptionsTab canWrite={canWrite} />}
      {tab === 'email' && <EmailTab canWrite={canWrite} />}
      {tab === 'ai' && <AiTab canWrite={canWrite} />}
      {tab === 'usage' && <AiUsageTab canWrite={canWrite} />}
      {tab === 'audit' && <AuditTab />}
    </div>
  );
}

function Overview({ data }: { data: AdminOverview }) {
  const warnings: string[] = [];
  if (data.health.adminsWithoutMfa > 0) {
    warnings.push(
      `${data.health.adminsWithoutMfa} privileged account${
        data.health.adminsWithoutMfa === 1 ? ' has' : 's have'
      } no second factor enrolled.`,
    );
  }
  if (!data.health.encryptionConfigured) {
    warnings.push('ENCRYPTION_KEY is not set — SMTP passwords and new MFA enrolments cannot be stored.');
  }
  if (!data.health.mfaEnforced) {
    warnings.push('Admin MFA enforcement is off (REQUIRE_ADMIN_MFA). Expected only in local development.');
  }

  return (
    <div className="space-y-4">
      {warnings.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
          <div className="flex items-start gap-2 text-sm text-amber-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <ul className="space-y-1">
              {warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Accounts"
          value={formatNumber(data.users.total)}
          hint={`${formatNumber(data.users.active)} active · ${formatNumber(data.users.new_30d)} new in 30d`}
        />
        <Stat
          label="Students / parents"
          value={`${formatNumber(data.users.students)} / ${formatNumber(data.users.parents)}`}
          hint={`${formatNumber(data.users.verified)} email-verified`}
        />
        <Stat
          label="Active subscriptions"
          value={formatNumber(data.subscriptions.active)}
          hint={`${formatNumber(data.subscriptions.premium)} premium · ${formatNumber(data.subscriptions.family)} family`}
        />
        <Stat
          label="AI spend (30d)"
          value={formatUsd(data.ai.cost_30d)}
          hint={`${formatNumber(data.ai.requests_30d)} requests · ${formatNumber(data.ai.tokens_30d)} tokens`}
        />
      </div>

      <Card title="Access" subtitle="Accounts that can reach this console.">
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
          <span>{formatNumber(data.privilegedAccounts.total)} privileged accounts</span>
          <span className="text-slate-300">·</span>
          <span>{formatNumber(data.privilegedAccounts.with_mfa)} with a second factor</span>
          <Badge tone={data.health.mfaEnforced ? 'green' : 'amber'}>
            {data.health.mfaEnforced ? 'MFA enforced' : 'MFA not enforced'}
          </Badge>
        </div>
      </Card>
    </div>
  );
}

export default AdminConsole;
