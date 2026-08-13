import React, { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  LockOpen,
  LogOut,
  RefreshCw,
  Search,
  ShieldOff,
  UserPlus,
  X,
} from 'lucide-react';
import { adminApi, type AdminUserDetail, type AdminUserFilters, type AdminUserSummary } from '../../services/adminApi';
import type { UserRole } from '../../types';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Field,
  Spinner,
  errorMessage,
  formatDate,
  formatDateTime,
  formatNumber,
  formatUsd,
  inputClass,
} from './shared';

const PAGE_SIZE = 25;

function roleTone(role: UserRole) {
  if (role === 'superadmin') return 'red' as const;
  if (role === 'admin') return 'indigo' as const;
  if (role === 'support') return 'amber' as const;
  return 'slate' as const;
}

export function UsersTab({ currentRole }: { currentRole: UserRole }) {
  const [filters, setFilters] = useState<AdminUserFilters>({ limit: PAGE_SIZE, offset: 0 });
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const canWrite = currentRole === 'admin' || currentRole === 'superadmin';

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminApi.listUsers(filters);
      setUsers(data.users);
      setTotal(data.total);
    } catch (err) {
      setError(errorMessage(err, 'Could not load users.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const applyFilter = (patch: Partial<AdminUserFilters>) =>
    setFilters((prev) => ({ ...prev, ...patch, offset: 0 }));

  return (
    <div className="space-y-4">
      <Card
        title="Accounts"
        subtitle={`${formatNumber(total)} total · students and parents`}
        actions={
          <>
            <Button onClick={load} loading={loading}>
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
            {canWrite && (
              <Button variant="primary" onClick={() => setShowCreate(true)}>
                <UserPlus className="h-3.5 w-3.5" />
                New account
              </Button>
            )}
          </>
        }
      >
        <ErrorNote message={error} />

        <div className="mb-3 flex flex-wrap items-end gap-2">
          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              applyFilter({ q: search.trim() || undefined });
            }}
          >
            <Field label="Search">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="name or email"
                  className={`${inputClass} pl-8`}
                />
              </div>
            </Field>
            <Button type="submit">Search</Button>
          </form>

          <Field label="Type">
            <select
              className={inputClass}
              value={filters.accountType ?? ''}
              onChange={(e) => applyFilter({ accountType: (e.target.value || undefined) as any })}
            >
              <option value="">All</option>
              <option value="student">Student</option>
              <option value="parent">Parent</option>
            </select>
          </Field>

          <Field label="Tier">
            <select
              className={inputClass}
              value={filters.tier ?? ''}
              onChange={(e) => applyFilter({ tier: (e.target.value || undefined) as any })}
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
              onChange={(e) => applyFilter({ status: (e.target.value || undefined) as any })}
            >
              <option value="">All</option>
              <option value="active">Active</option>
              <option value="inactive">Deactivated</option>
              <option value="locked">Locked out</option>
            </select>
          </Field>

          <Field label="Role">
            <select
              className={inputClass}
              value={filters.role ?? ''}
              onChange={(e) => applyFilter({ role: (e.target.value || undefined) as any })}
            >
              <option value="">All</option>
              <option value="user">User</option>
              <option value="support">Support</option>
              <option value="admin">Admin</option>
              <option value="superadmin">Superadmin</option>
            </select>
          </Field>

          {canWrite && (
            <Button
              variant={filters.reveal ? 'danger' : 'secondary'}
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  reveal: !prev.reveal,
                  reason: prev.reveal ? undefined : 'admin console review',
                }))
              }
              title="Unmasking personal data is recorded in the audit log"
            >
              {filters.reveal ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {filters.reveal ? 'Hide details' : 'Reveal (audited)'}
            </Button>
          )}
        </div>

        {loading && users.length === 0 ? (
          <Spinner />
        ) : users.length === 0 ? (
          <EmptyState message="No accounts match these filters." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="py-2 pr-3 font-medium">Name</th>
                  <th className="py-2 pr-3 font-medium">Email</th>
                  <th className="py-2 pr-3 font-medium">Type</th>
                  <th className="py-2 pr-3 font-medium">Tier</th>
                  <th className="py-2 pr-3 font-medium">Status</th>
                  <th className="py-2 pr-3 font-medium">Last login</th>
                  <th className="py-2 pr-3 font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="py-2 pr-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-900">{user.name}</span>
                        {user.role !== 'user' && <Badge tone={roleTone(user.role)}>{user.role}</Badge>}
                      </div>
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs text-slate-600">{user.email}</td>
                    <td className="py-2 pr-3 text-slate-600">{user.account_type}</td>
                    <td className="py-2 pr-3">
                      <Badge tone={user.subscription_tier === 'free' ? 'slate' : 'green'}>
                        {user.subscription_tier}
                      </Badge>
                    </td>
                    <td className="py-2 pr-3">
                      <div className="flex flex-wrap gap-1">
                        {!user.is_active && <Badge tone="red">deactivated</Badge>}
                        {user.locked_until && new Date(user.locked_until) > new Date() && (
                          <Badge tone="amber">locked</Badge>
                        )}
                        {!user.email_verified && <Badge tone="amber">unverified</Badge>}
                        {user.mfa_enabled && <Badge tone="green">2FA</Badge>}
                        {user.is_active && user.email_verified && !user.mfa_enabled && (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </div>
                    </td>
                    <td className="py-2 pr-3 text-xs text-slate-500">{formatDate(user.last_login_at)}</td>
                    <td className="py-2 pr-3 text-right">
                      <Button size="xs" onClick={() => setSelectedId(user.id)}>
                        Manage
                      </Button>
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
              {(filters.offset ?? 0) + 1}–{Math.min((filters.offset ?? 0) + PAGE_SIZE, total)} of {formatNumber(total)}
            </span>
            <div className="flex gap-2">
              <Button
                size="xs"
                disabled={(filters.offset ?? 0) === 0}
                onClick={() => setFilters((p) => ({ ...p, offset: Math.max(0, (p.offset ?? 0) - PAGE_SIZE) }))}
              >
                Previous
              </Button>
              <Button
                size="xs"
                disabled={(filters.offset ?? 0) + PAGE_SIZE >= total}
                onClick={() => setFilters((p) => ({ ...p, offset: (p.offset ?? 0) + PAGE_SIZE }))}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {showCreate && (
        <CreateUserPanel
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
          currentRole={currentRole}
        />
      )}

      {selectedId && (
        <UserDetailPanel
          userId={selectedId}
          currentRole={currentRole}
          onClose={() => setSelectedId(null)}
          onChanged={load}
        />
      )}
    </div>
  );
}

function CreateUserPanel({
  onClose,
  onCreated,
  currentRole,
}: {
  onClose: () => void;
  onCreated: () => void;
  currentRole: UserRole;
}) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [accountType, setAccountType] = useState<'student' | 'parent'>('student');
  const [role, setRole] = useState<UserRole>('user');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await adminApi.createUser({ email, name, accountType, role });
      onCreated();
    } catch (err) {
      setError(errorMessage(err, 'Could not create the account.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      title="New account"
      subtitle="The invitee sets their own password from the emailed link — no password is set here."
      actions={
        <Button variant="ghost" size="xs" onClick={onClose}>
          <X className="h-3.5 w-3.5" />
        </Button>
      }
    >
      <ErrorNote message={error} />
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <Field label="Email">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Full name">
          <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Account type">
          <select value={accountType} onChange={(e) => setAccountType(e.target.value as any)} className={inputClass}>
            <option value="student">Student</option>
            <option value="parent">Parent</option>
          </select>
        </Field>
        <Field label="Role" hint="Only a superadmin can create another superadmin.">
          <select value={role} onChange={(e) => setRole(e.target.value as UserRole)} className={inputClass}>
            <option value="user">User</option>
            <option value="support">Support (read-only admin)</option>
            <option value="admin">Admin</option>
            {currentRole === 'superadmin' && <option value="superadmin">Superadmin</option>}
          </select>
        </Field>
        <div className="sm:col-span-2 flex justify-end gap-2">
          <Button type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={saving}>
            Create and invite
          </Button>
        </div>
      </form>
    </Card>
  );
}

function UserDetailPanel({
  userId,
  currentRole,
  onClose,
  onChanged,
}: {
  userId: string;
  currentRole: UserRole;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [reveal, setReveal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [newEmail, setNewEmail] = useState('');

  const canWrite = currentRole === 'admin' || currentRole === 'superadmin';

  const load = useCallback(async () => {
    setError(null);
    try {
      setDetail(await adminApi.getUser(userId, { reveal, reason: reveal ? 'admin console review' : undefined }));
    } catch (err) {
      setError(errorMessage(err, 'Could not load this account.'));
    }
  }, [userId, reveal]);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (label: string, action: () => Promise<unknown>, successMessage: string) => {
    setBusy(label);
    setError(null);
    setNotice(null);
    try {
      await action();
      setNotice(successMessage);
      await load();
      onChanged();
    } catch (err) {
      setError(errorMessage(err, 'That action failed.'));
    } finally {
      setBusy(null);
    }
  };

  if (!detail) {
    return (
      <Card title="Account" actions={<Button variant="ghost" size="xs" onClick={onClose}><X className="h-3.5 w-3.5" /></Button>}>
        <ErrorNote message={error} />
        {!error && <Spinner />}
      </Card>
    );
  }

  const user = detail.user;

  return (
    <Card
      title={user.name}
      subtitle={`${user.account_type} · joined ${formatDate(user.created_at)}`}
      actions={
        <>
          {canWrite && (
            <Button variant={reveal ? 'danger' : 'secondary'} size="xs" onClick={() => setReveal((r) => !r)}>
              {reveal ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {reveal ? 'Mask' : 'Reveal (audited)'}
            </Button>
          )}
          <Button variant="ghost" size="xs" onClick={onClose}>
            <X className="h-3.5 w-3.5" />
          </Button>
        </>
      }
    >
      <ErrorNote message={error} />
      {notice && (
        <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <dl className="space-y-1.5 text-sm">
            <Row label="Email" value={<span className="font-mono text-xs">{user.email}</span>} />
            <Row label="Role" value={<Badge tone={roleTone(user.role)}>{user.role}</Badge>} />
            <Row
              label="Status"
              value={
                <span className="flex gap-1">
                  <Badge tone={user.is_active ? 'green' : 'red'}>{user.is_active ? 'active' : 'deactivated'}</Badge>
                  <Badge tone={user.email_verified ? 'green' : 'amber'}>
                    {user.email_verified ? 'verified' : 'unverified'}
                  </Badge>
                  <Badge tone={detail.mfa.enabled ? 'green' : 'slate'}>
                    {detail.mfa.enabled ? '2FA on' : '2FA off'}
                  </Badge>
                </span>
              }
            />
            <Row label="Last login" value={formatDateTime(user.last_login_at)} />
            <Row label="Failed sign-ins" value={String(user.failed_login_count ?? 0)} />
            <Row label="Subscription" value={`${user.subscription_tier} (${user.subscription_status ?? 'none'})`} />
            <Row
              label="AI usage (30d)"
              value={`${formatNumber(detail.aiUsage30d.requests)} requests · ${formatNumber(
                Number(detail.aiUsage30d.tokens_input) + Number(detail.aiUsage30d.tokens_output),
              )} tokens · ${formatUsd(detail.aiUsage30d.cost_estimate)}`}
            />
          </dl>

          <div>
            <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Linked student profiles
            </h4>
            {detail.profiles.length === 0 ? (
              <p className="text-sm text-slate-500">None.</p>
            ) : (
              <ul className="space-y-1 text-sm text-slate-600">
                {detail.profiles.map((p: any) => (
                  <li key={p.id} className="flex items-center justify-between rounded border border-slate-100 px-2 py-1">
                    <span>{p.name}</span>
                    <span className="text-xs text-slate-400">
                      {p.curriculum} · Year {p.current_year_level ?? '—'}
                      {p.parent_id === user.id ? ' · as parent' : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {canWrite && (
          <div className="space-y-3">
            <div className="rounded-lg border border-slate-200 p-3">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Credentials</h4>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="xs"
                  loading={busy === 'reset'}
                  onClick={() => run('reset', () => adminApi.sendPasswordReset(user.id), 'Password reset email sent.')}
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Send password reset
                </Button>
                <Button
                  size="xs"
                  loading={busy === 'logout'}
                  onClick={() => run('logout', () => adminApi.forceLogout(user.id), 'All sessions revoked.')}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Revoke sessions
                </Button>
                <Button
                  size="xs"
                  loading={busy === 'unlock'}
                  onClick={() => run('unlock', () => adminApi.unlockUser(user.id), 'Lockout cleared.')}
                >
                  <LockOpen className="h-3.5 w-3.5" />
                  Clear lockout
                </Button>
                {detail.mfa.enabled && (
                  <Button
                    size="xs"
                    variant="danger"
                    loading={busy === 'mfa'}
                    onClick={() =>
                      run('mfa', () => adminApi.resetUserMfa(user.id), 'Two-factor removed; the user must re-enrol.')
                    }
                  >
                    <ShieldOff className="h-3.5 w-3.5" />
                    Reset 2FA
                  </Button>
                )}
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Passwords are never visible or settable here — the user always chooses their own.
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 p-3">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Change email</h4>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="new@address.nz"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className={inputClass}
                />
                <Button
                  size="xs"
                  disabled={!newEmail}
                  loading={busy === 'email'}
                  onClick={() =>
                    run(
                      'email',
                      () => adminApi.changeUserEmail(user.id, newEmail),
                      'Email changed. A verification link was sent and existing sessions were revoked.',
                    )
                  }
                >
                  Update
                </Button>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-3">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Account state</h4>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="xs"
                  loading={busy === 'active'}
                  onClick={() =>
                    run(
                      'active',
                      () => adminApi.updateUser(user.id, { isActive: !user.is_active }),
                      user.is_active ? 'Account deactivated.' : 'Account reactivated.',
                    )
                  }
                >
                  {user.is_active ? 'Deactivate' : 'Reactivate'}
                </Button>
                <Button
                  size="xs"
                  loading={busy === 'verify'}
                  onClick={() =>
                    run(
                      'verify',
                      () => adminApi.updateUser(user.id, { emailVerified: !user.email_verified }),
                      'Verification flag updated.',
                    )
                  }
                >
                  Mark {user.email_verified ? 'unverified' : 'verified'}
                </Button>
              </div>

              {currentRole === 'superadmin' && (
                <div className="mt-3">
                  <Field label="Role">
                    <select
                      className={inputClass}
                      value={user.role}
                      onChange={(e) =>
                        run(
                          'role',
                          () => adminApi.changeUserRole(user.id, e.target.value as UserRole),
                          'Role updated; the account was signed out of all sessions.',
                        )
                      }
                    >
                      <option value="user">User</option>
                      <option value="support">Support</option>
                      <option value="admin">Admin</option>
                      <option value="superadmin">Superadmin</option>
                    </select>
                  </Field>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-slate-50 pb-1.5">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="text-right text-sm text-slate-800">{value}</dd>
    </div>
  );
}

export default UsersTab;
