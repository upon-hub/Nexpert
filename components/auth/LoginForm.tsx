import React, { useEffect, useState } from 'react';
import { Mail, Lock, Eye, EyeOff, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isMfaChallenge } from '../../types';

interface LoginFormProps {
  onSuccess?: () => void;
  onSwitchToRegister?: () => void;
  onForgotPassword?: () => void;
}

export function LoginForm({ onSuccess, onSwitchToRegister, onForgotPassword }: LoginFormProps) {
  const { login, completeMfaLogin, loginWithGoogle, loginWithApple } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<'google' | 'apple' | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Set once the password step succeeds on an account with a second factor.
  const [mfaToken, setMfaToken] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
  const appleClientId = import.meta.env.VITE_APPLE_CLIENT_ID as string | undefined;
  const appleRedirectUri = (import.meta.env.VITE_APPLE_REDIRECT_URI as string | undefined) || window.location.origin;

  useEffect(() => {
    const loadScript = (id: string, src: string) => {
      if (document.getElementById(id)) return;
      const script = document.createElement('script');
      script.id = id;
      script.src = src;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    };

    if (googleClientId) {
      loadScript('google-identity-services', 'https://accounts.google.com/gsi/client');
    }
    if (appleClientId) {
      loadScript('apple-signin-sdk', 'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js');
    }
  }, [googleClientId, appleClientId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await login({ email, password, rememberMe });
      if (isMfaChallenge(result)) {
        setMfaToken(result.mfaToken);
        return;
      }
      onSuccess?.();
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaToken) return;
    setError(null);
    setIsLoading(true);

    try {
      await completeMfaLogin(mfaToken, mfaCode.trim(), rememberMe);
      onSuccess?.();
    } catch (err: any) {
      setError(err.message || 'That code was not accepted.');
      setMfaCode('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    if (!googleClientId) {
      setError('Google Sign-In is not configured. Missing VITE_GOOGLE_CLIENT_ID.');
      return;
    }
    if (!(window as any).google?.accounts?.id) {
      setError('Google Sign-In SDK is still loading. Please try again.');
      return;
    }

    setSocialLoading('google');
    try {
      await new Promise<void>((resolve, reject) => {
        (window as any).google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async (response: { credential?: string }) => {
            if (!response?.credential) {
              reject(new Error('Google did not return a credential.'));
              return;
            }
            try {
              await loginWithGoogle(response.credential, rememberMe);
              resolve();
            } catch (e) {
              reject(e);
            }
          },
        });
        (window as any).google.accounts.id.prompt((notification: any) => {
          if (notification?.isNotDisplayed?.() || notification?.isSkippedMoment?.()) {
            reject(new Error('Google sign-in prompt was not displayed. Please allow popups/cookies and retry.'));
          }
        });
      });
      onSuccess?.();
    } catch (err: any) {
      setError(err.message || 'Google sign-in failed.');
    } finally {
      setSocialLoading(null);
    }
  };

  const handleAppleSignIn = async () => {
    setError(null);
    if (!appleClientId) {
      setError('Apple Sign-In is not configured. Missing VITE_APPLE_CLIENT_ID.');
      return;
    }
    if (!(window as any).AppleID?.auth) {
      setError('Apple Sign-In SDK is still loading. Please try again.');
      return;
    }

    setSocialLoading('apple');
    try {
      (window as any).AppleID.auth.init({
        clientId: appleClientId,
        scope: 'name email',
        redirectURI: appleRedirectUri,
        usePopup: true,
      });

      const response = await (window as any).AppleID.auth.signIn();
      const idToken = response?.authorization?.id_token;
      if (!idToken) {
        throw new Error('Apple did not return an id token.');
      }

      const givenName = response?.user?.name?.firstName || '';
      const familyName = response?.user?.name?.lastName || '';
      const fullName = `${givenName} ${familyName}`.trim() || undefined;

      await loginWithApple(idToken, fullName, rememberMe);
      onSuccess?.();
    } catch (err: any) {
      setError(err.message || 'Apple sign-in failed.');
    } finally {
      setSocialLoading(null);
    }
  };

  if (mfaToken) {
    return (
      <div className="mx-auto w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-medium text-gray-900">Two-step verification</h2>
          <p className="mt-1 text-sm text-gray-600">
            Enter the 6-digit code from your authenticator app, or one of your backup codes.
          </p>
        </div>

        <form onSubmit={handleMfaSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <div>
            <label htmlFor="mfa-code" className="mb-1 block text-sm font-medium text-gray-700">
              Verification code
            </label>
            <input
              id="mfa-code"
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-center text-lg tracking-[0.3em] focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
              placeholder="000000"
              inputMode="text"
              autoComplete="one-time-code"
              autoFocus
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || mfaCode.trim().length < 6}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Verify and sign in'}
          </button>

          <button
            type="button"
            onClick={() => {
              setMfaToken(null);
              setMfaCode('');
              setError(null);
            }}
            className="w-full text-xs font-medium text-gray-500 hover:text-gray-700"
          >
            Use a different account
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="mb-6 text-center">
        <h2 className="text-lg font-medium text-gray-900">Sign In</h2>
        <p className="mt-1 text-sm text-gray-600">Continue your Nexpert journey.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3 text-sm transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-10 text-sm transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter your password"
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            />
            <span className="ml-2 text-xs text-gray-600">Remember me</span>
          </label>

          <button
            type="button"
            onClick={onForgotPassword}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-500"
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={isLoading || socialLoading !== null}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Signing in...
            </>
          ) : (
            'Sign in'
          )}
        </button>

        <div className="relative py-1">
          <div className="border-t border-gray-200" />
          <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-xs text-gray-500">
            OR
          </span>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isLoading || socialLoading !== null}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {socialLoading === 'google' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Signing in with Google...
            </>
          ) : (
            'Continue with Google'
          )}
        </button>

        <button
          type="button"
          onClick={handleAppleSignIn}
          disabled={isLoading || socialLoading !== null}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-black px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {socialLoading === 'apple' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Signing in with Apple...
            </>
          ) : (
            'Continue with Apple'
          )}
        </button>
      </form>

      <div className="mt-5 text-center">
        <p className="text-sm text-gray-600">
          Don't have an account?{' '}
          <button
            onClick={onSwitchToRegister}
            className="text-indigo-600 hover:text-indigo-500 font-medium"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}
