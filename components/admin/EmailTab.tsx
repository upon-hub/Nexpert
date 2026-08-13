import React, { useCallback, useEffect, useState } from 'react';
import { Mail, Plug, RefreshCw, Send, Trash2 } from 'lucide-react';
import { adminApi, type SmtpSetting } from '../../services/adminApi';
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
  inputClass,
} from './shared';

interface EmailStatus {
  transport: 'smtp' | 'resend' | 'dev-log';
  smtpHost: string | null;
  fromEmail: string | null;
  encryptionConfigured: boolean;
}

const BLANK = {
  name: '',
  provider: 'custom_smtp',
  host: '',
  port: 587,
  useTls: true,
  username: '',
  password: '',
  fromEmail: '',
  fromName: 'Nexpert',
  isDefault: false,
  isActive: true,
};

export function EmailTab({ canWrite }: { canWrite: boolean }) {
  const [status, setStatus] = useState<EmailStatus | null>(null);
  const [settings, setSettings] = useState<SmtpSetting[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [form, setForm] = useState({ ...BLANK });
  const [testRecipient, setTestRecipient] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statusData, listData] = await Promise.all([adminApi.getEmailStatus(), adminApi.listSmtp()]);
      setStatus(statusData);
      setSettings(listData.settings);
    } catch (err) {
      setError(errorMessage(err, 'Could not load email configuration.'));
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
      setError(errorMessage(err, 'That action failed.'));
    } finally {
      setBusy(null);
    }
  };

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    return run(
      'create',
      async () => {
        await adminApi.createSmtp({
          ...form,
          port: Number(form.port),
          password: form.password || undefined,
        });
        setForm({ ...BLANK });
      },
      'SMTP profile saved.',
    );
  };

  return (
    <div className="space-y-4">
      <Card
        title="Delivery"
        subtitle="Which transport transactional email is going out through right now."
        actions={
          <Button onClick={load} loading={loading}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        }
      >
        <ErrorNote message={error} />
        {notice && (
          <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            {notice}
          </div>
        )}

        {status && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Badge tone={status.transport === 'smtp' ? 'green' : status.transport === 'resend' ? 'indigo' : 'amber'}>
              {status.transport}
            </Badge>
            <span className="text-slate-600">
              {status.transport === 'smtp'
                ? `via ${status.smtpHost}`
                : status.transport === 'resend'
                  ? 'via the Resend API'
                  : 'no transport configured — emails are logged, not sent'}
            </span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-600">from {status.fromEmail ?? 'not set'}</span>
            {!status.encryptionConfigured && (
              <Badge tone="red">ENCRYPTION_KEY not set — passwords cannot be stored</Badge>
            )}
          </div>
        )}
      </Card>

      <Card title="SMTP profiles" subtitle="Passwords are encrypted on save and never returned by the API.">
        {loading && settings.length === 0 ? (
          <Spinner />
        ) : settings.length === 0 ? (
          <EmptyState message="No SMTP profiles yet. Add one below to move off the Resend API." />
        ) : (
          <div className="space-y-2">
            {settings.map((s) => (
              <div key={s.id} className="rounded-lg border border-slate-200 p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-indigo-600" />
                      <span className="text-sm font-medium text-slate-900">{s.name || s.provider}</span>
                      {s.is_default && <Badge tone="indigo">default</Badge>}
                      <Badge tone={s.is_active ? 'green' : 'slate'}>{s.is_active ? 'active' : 'inactive'}</Badge>
                      {s.has_password ? <Badge tone="green">password set</Badge> : <Badge tone="amber">no password</Badge>}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {s.host}:{s.port} · {s.use_tls ? 'TLS' : 'no TLS'} · {s.username || 'no auth'} · from{' '}
                      {s.from_email || 'not set'}
                    </div>
                    {s.last_tested_at && (
                      <div className="mt-1 text-xs">
                        <span className={s.last_test_ok ? 'text-emerald-600' : 'text-red-600'}>
                          Last test {s.last_test_ok ? 'passed' : 'failed'} {formatDateTime(s.last_tested_at)}
                        </span>
                        {!s.last_test_ok && s.last_test_error && (
                          <span className="text-slate-500"> — {s.last_test_error}</span>
                        )}
                      </div>
                    )}
                  </div>

                  {canWrite && (
                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        size="xs"
                        loading={busy === `test-${s.id}`}
                        onClick={() => run(`test-${s.id}`, () => adminApi.testSmtp(s.id), 'Connection and login succeeded.')}
                      >
                        <Plug className="h-3.5 w-3.5" />
                        Test connection
                      </Button>
                      <Button
                        size="xs"
                        loading={busy === `send-${s.id}`}
                        disabled={!testRecipient}
                        onClick={() =>
                          run(`send-${s.id}`, () => adminApi.testSmtp(s.id, testRecipient), `Test message sent to ${testRecipient}.`)
                        }
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send test
                      </Button>
                      {!s.is_default && (
                        <Button
                          size="xs"
                          loading={busy === `default-${s.id}`}
                          onClick={() =>
                            run(`default-${s.id}`, () => adminApi.updateSmtp(s.id, { isDefault: true }), 'Default profile changed.')
                          }
                        >
                          Make default
                        </Button>
                      )}
                      <Button
                        size="xs"
                        variant="danger"
                        loading={busy === `delete-${s.id}`}
                        onClick={() => run(`delete-${s.id}`, () => adminApi.deleteSmtp(s.id), 'Profile deleted.')}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {canWrite && (
              <Field label="Test recipient" hint="Used by “Send test” above.">
                <input
                  type="email"
                  value={testRecipient}
                  onChange={(e) => setTestRecipient(e.target.value)}
                  placeholder="you@nexpert.co.nz"
                  className={inputClass}
                />
              </Field>
            )}
          </div>
        )}
      </Card>

      {canWrite && (
        <Card title="Add SMTP profile">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Label">
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Primary"
                className={inputClass}
              />
            </Field>
            <Field label="Provider">
              <input
                required
                value={form.provider}
                onChange={(e) => setForm({ ...form, provider: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Host">
              <input
                required
                value={form.host}
                onChange={(e) => setForm({ ...form, host: e.target.value })}
                placeholder="smtp.provider.com"
                className={inputClass}
              />
            </Field>
            <Field label="Port" hint="465 uses implicit TLS; 587 negotiates STARTTLS.">
              <input
                type="number"
                required
                value={form.port}
                onChange={(e) => setForm({ ...form, port: Number(e.target.value) })}
                className={inputClass}
              />
            </Field>
            <Field label="Username">
              <input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className={inputClass}
                autoComplete="off"
              />
            </Field>
            <Field label="Password" hint="Encrypted on save; write-only.">
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className={inputClass}
                autoComplete="new-password"
              />
            </Field>
            <Field label="From address">
              <input
                type="email"
                value={form.fromEmail}
                onChange={(e) => setForm({ ...form, fromEmail: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="From name">
              <input
                value={form.fromName}
                onChange={(e) => setForm({ ...form, fromName: e.target.value })}
                className={inputClass}
              />
            </Field>
            <div className="flex items-end gap-4">
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={form.useTls}
                  onChange={(e) => setForm({ ...form, useTls: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                Require TLS
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                Make default
              </label>
            </div>
            <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
              <Button type="submit" variant="primary" loading={busy === 'create'}>
                Save profile
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}

export default EmailTab;
