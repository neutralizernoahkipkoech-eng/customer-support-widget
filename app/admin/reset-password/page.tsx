'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';

function LoadingScreen() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-5 text-white">
      <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/20 blur-3xl" />

      <section
        className="relative w-full max-w-sm rounded-3xl border border-white/10 bg-slate-900/90 p-8 text-center shadow-2xl shadow-black/40 backdrop-blur-xl"
        role="status"
        aria-live="polite"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-lg shadow-cyan-500/25">
          <KeyRound className="h-8 w-8" />
        </div>

        <h1 className="mt-6 text-xl font-black">Reset Password</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Verifying your secure password reset link.
        </p>

        <div className="mt-7 flex items-center justify-center gap-2 text-sm font-semibold text-cyan-300">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Loading...
        </div>
      </section>
    </main>
  );
}

function ResetPasswordForm() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const urlToken = searchParams.get('token');

    if (!urlToken) {
      setTokenError(
        'Missing reset token. Please use the link from your email.'
      );
    } else {
      setToken(urlToken);
    }
  }, [searchParams]);

  const passwordChecks = [
    {
      label: 'At least 6 characters',
      valid: password.length >= 6,
    },
    {
      label: 'Contains a number',
      valid: /\d/.test(password),
    },
    {
      label: 'Contains uppercase and lowercase letters',
      valid: /[a-z]/.test(password) && /[A-Z]/.test(password),
    },
    {
      label: 'Passwords match',
      valid: password.length > 0 && password === confirmPassword,
    },
  ];

  const passwordStrength = passwordChecks.filter(
    (check) => check.valid
  ).length;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    if (!password) {
      setError('Please enter a new password.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(
          data.error || 'Failed to reset password. Please try again.'
        );
        setLoading(false);
        return;
      }

      router.push('/admin/login?reset=success');
      router.refresh();
    } catch (err) {
      console.error('[ResetPassword] Fetch error:', err);
      setError(
        'Network error. Please check your connection and try again.'
      );
      setLoading(false);
    }
  };

  if (tokenError) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-10 text-white">
        <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500/15 blur-3xl" />

        <section className="relative w-full max-w-md animate-slide-up rounded-[2rem] border border-white/10 bg-slate-900/90 p-6 text-center shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-red-400/20 bg-red-400/10">
            <ShieldAlert className="h-10 w-10 text-red-300" />
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-red-300">
            Password Recovery
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-tight">
            Invalid Reset Link
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            {tokenError}
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-left text-sm leading-6 text-red-200">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-300" />
            <p>
              The reset link may be incomplete, expired or already used.
              Request a new secure link to continue.
            </p>
          </div>

          <Link
            href="/admin/forgot-password"
            className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-600 px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-cyan-500/25 transition hover:-translate-y-0.5"
          >
            <Mail className="h-4 w-4" />
            Request a New Reset Link
          </Link>

          <Link
            href="/admin/login"
            className="mt-5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-cyan-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-10 text-white">
      <div className="absolute -left-24 top-0 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />

      <section className="relative w-full max-w-md animate-slide-up rounded-[2rem] border border-white/10 bg-slate-900/90 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
        <Link
          href="/admin/login"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-cyan-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to login
        </Link>

        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-lg shadow-cyan-500/25">
            <KeyRound className="h-8 w-8" />
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
            SupportWidget AI
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-tight">
            Reset Password
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Create a new secure password for your administrator account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" autoComplete="off">
          <div>
            <label
              htmlFor="new-password"
              className="mb-2 block text-sm font-semibold text-slate-200"
            >
              New Password
            </label>

            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />

              <input
                id="new-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 py-3.5 pl-12 pr-12 text-sm text-white shadow-inner outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10 disabled:opacity-60"
                placeholder="At least 6 characters"
                autoComplete="new-password"
                disabled={loading}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Minimum 6 characters. A longer password with numbers and mixed
              letters is stronger.
            </p>
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="mb-2 block text-sm font-semibold text-slate-200"
            >
              Confirm Password
            </label>

            <div className="relative">
              <ShieldCheck className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />

              <input
                id="confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 py-3.5 pl-12 pr-12 text-sm text-white shadow-inner outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10 disabled:opacity-60"
                placeholder="Confirm your new password"
                autoComplete="new-password"
                disabled={loading}
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((current) => !current)
                }
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                aria-label={
                  showConfirmPassword
                    ? 'Hide confirmation password'
                    : 'Show confirmation password'
                }
                title={
                  showConfirmPassword
                    ? 'Hide password'
                    : 'Show password'
                }
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                Password Strength
              </p>
              <p className="text-xs font-semibold text-cyan-300">
                {passwordStrength}/4
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className={`h-1.5 rounded-full transition ${
                    passwordStrength >= level
                      ? 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                      : 'bg-white/10'
                  }`}
                />
              ))}
            </div>

            <ul className="mt-4 space-y-2">
              {passwordChecks.map((check) => (
                <li
                  key={check.label}
                  className={`flex items-center gap-2 text-xs ${
                    check.valid ? 'text-emerald-300' : 'text-slate-500'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                      check.valid
                        ? 'bg-emerald-400/15 text-emerald-300'
                        : 'bg-white/5 text-slate-600'
                    }`}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                  {check.label}
                </li>
              ))}
            </ul>
          </div>

          {error && (
            <div
              className="flex items-start gap-3 rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm leading-6 text-red-200"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-300" />
              <p>{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-600 px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-cyan-500/25 transition hover:-translate-y-0.5 hover:shadow-cyan-500/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/25 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle className="h-5 w-5 animate-spin" />
                Resetting Password...
              </>
            ) : (
              <>
                <KeyRound className="h-5 w-5" />
                Reset Password
              </>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-6 text-center text-sm text-slate-400">
          Remember your password?{' '}
          <Link
            href="/admin/login"
            className="font-bold text-cyan-300 transition hover:text-cyan-200"
          >
            Sign In
          </Link>
        </div>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
          <LockKeyhole className="h-3.5 w-3.5 text-emerald-400" />
          Protected password recovery
        </p>
      </section>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <ResetPasswordForm />
    </Suspense>
  );
}