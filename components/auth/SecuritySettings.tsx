import React, { useEffect, useState } from 'react';
import { AlertCircle, Copy, KeyRound, Loader2, ShieldCheck, ShieldOff } from 'lucide-react';
import { authApi } from '../../services/apiClient';
import type { MfaStatus } from '../../types';

/**
 * Self-service account security: two-factor enrolment, backup codes and
 * password change.
 *
 * The TOTP secret and backup codes are shown exactly once, at the moment they
 * are created, and are never fetched again — the server only keeps an encrypted
 * seed and bcrypt hashes.
 */
export function SecuritySettings({ onBack }: { onBack?: () => void }) {
  const [status, setStatus] = useState<MfaStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [enrolment, setEnrolment] = useState<{ secret: string; otpauthUri: string } | null>(null);
  const [code, setCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [disablePassword, setDisablePassword] = useState('');
  const [disableCode, setDisableCode] = useState('');

  const load = async () => {
    try {
      setStatus(await authApi.getMfaStatus());
    } catch (err: any) {
      setError(err?.message ?? 'Could not load your security settings.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startSetup = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      setEnrolment(await authApi.startMfaSetup());
      setBackupCodes(null);
    } catch (err: any) {
      setError(err?.message ?? 'Could not start setup.');
    } finally {
      setBusy(false);
    }
  };

  const confirmSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result = await authApi.enableMfa(code.trim());
      setBackupCodes(result.backupCodes);
      setEnrolment(null);
      setCode('');
      setNotice('Two-factor authentication is on. Save your backup codes now — they are not shown again.');
      await load();
    } catch (err: any) {
      setError(err?.message ?? 'That code was not accepted.');
    } finally {
      setBusy(false);
    }
  };

  const disable = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await authApi.disableMfa(disablePassword, disableCode.trim());
      setDisablePassword('');
      setDisableCode('');
      setNotice('Two-factor authentication has been turned off.');
      await load();
    } catch (err: any) {
      setError(err?.message ?? 'Could not turn off two-factor authentication.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-4">
      <header className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-medium text-slate-900">Account security</h1>
            <p className="text-sm text-slate-500">Two-factor authentication and recovery codes.</p>
          </div>
        </div>
        {onBack && (
          <button onClick={onBack} className="text-sm font-medium text-slate-500 hover:text-slate-700">
            Back
          </button>
        )}
      </header>

      {error && (
        <div className="mb-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}
      {notice && (
        <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Two-factor authentication</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {status?.enabled
                ? `On since ${status.confirmedAt ? new Date(status.confirmedAt).toLocaleDateString() : 'recently'} · ${
                    status.backupCodesRemaining
                  } backup codes left`
                : 'Off. Admin accounts are required to have this on.'}
            </p>
          </div>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
              status?.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {status?.enabled ? 'enabled' : 'disabled'}
          </span>
        </div>

        {!status?.enabled && !enrolment && (
          <button
            onClick={startSetup}
            disabled={busy}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
            Set up authenticator
          </button>
        )}

        {enrolment && (
          <form onSubmit={confirmSetup} className="mt-4 space-y-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-sm text-slate-600">
                Add this key to your authenticator app (1Password, Google Authenticator, Authy), then enter the
                6-digit code it shows.
              </p>
              <div className="mt-2 flex items-center gap-2">
                <code className="flex-1 break-all rounded border border-slate-200 bg-white px-2 py-1.5 font-mono text-sm tracking-wider text-slate-900">
                  {enrolment.secret.match(/.{1,4}/g)?.join(' ')}
                </code>
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(enrolment.secret)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-white"
                  title="Copy key"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Account: Nexpert · algorithm SHA1 · 6 digits · 30-second period
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Verification code</label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                className="w-40 rounded-lg border border-slate-200 px-3 py-2 text-center tracking-[0.3em] focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={busy || code.trim().length !== 6}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                Turn on
              </button>
              <button
                type="button"
                onClick={() => setEnrolment(null)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {backupCodes && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
            <p className="text-sm font-medium text-amber-900">Backup codes — shown once</p>
            <p className="mt-0.5 text-xs text-amber-800">
              Each works a single time if you lose your authenticator. Store them somewhere safe.
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1 font-mono text-sm text-amber-900 sm:grid-cols-3">
              {backupCodes.map((c) => (
                <span key={c} className="rounded bg-white/70 px-2 py-1 text-center">
                  {c}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(backupCodes.join('\n'))}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2 py-1 text-xs font-medium text-amber-900"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy all
            </button>
          </div>
        )}

        {status?.enabled && (
          <form onSubmit={disable} className="mt-4 border-t border-slate-100 pt-4">
            <h3 className="text-sm font-medium text-slate-900">Turn off two-factor</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Requires your password and a current code, so a stolen session alone cannot remove it.
            </p>
            <div className="mt-2 flex flex-wrap items-end gap-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Password</label>
                <input
                  type="password"
                  value={disablePassword}
                  onChange={(e) => setDisablePassword(e.target.value)}
                  autoComplete="current-password"
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Current code</label>
                <input
                  value={disableCode}
                  onChange={(e) => setDisableCode(e.target.value)}
                  inputMode="numeric"
                  className="w-32 rounded-lg border border-slate-200 px-2.5 py-1.5 text-center text-sm tracking-widest focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <button
                type="submit"
                disabled={busy || !disablePassword || !disableCode}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                <ShieldOff className="h-4 w-4" />
                Turn off
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

export default SecuritySettings;
