'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  Mail,
  MailCheck,
  SendHorizontal,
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

        <h1 className="mt-6 text-xl font-black">Password Recovery</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Preparing the secure password reset page.
        </p>

        <div className="mt-7 flex items-center justify-center gap-2 text-sm font-semibold text-cyan-300">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Loading...
        </div>
      </section>
    </main>
  );
}

function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    if (!email.trim()) {
      setError('Please enter your email address.');
      setLoading(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(
          data.error || 'Failed to send reset link. Please try again.'
        );
        setLoading(false);
        return;
      }

      // Always show the same success message to prevent email enumeration.
      setSubmitted(true);
      setLoading(false);
    } catch (err) {
      console.error('[ForgotPassword] Fetch error:', err);
      setError(
        'Network error. Please check your connection and try again.'
      );
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-10 text-white">
        <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/20 blur-3xl" />

        <section className="relative w-full max-w-md animate-slide-up rounded-[2rem] border border-white/10 bg-slate-900/90 p-6 text-center shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10">
            <MailCheck className="h-10 w-10 text-emerald-300" />
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
            Reset Link Sent
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-tight">
            Check Your Email
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            If an administrator account exists for that email address, a
            password reset link has been sent.
          </p>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-left text-sm leading-6 text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
            <p>
              Check your inbox and follow the instructions to reset your
              password. Also check your spam or junk folder if the email does
              not appear.
            </p>
          </div>

          <Link
            href="/admin/login"
            className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-600 px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-cyan-500/25 transition hover:-translate-y-0.5"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>

          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <LockKeyhole className="h-3.5 w-3.5 text-emerald-400" />
            Secure password recovery
          </p>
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
            Forgot Password
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Enter your administrator email address and we will send you a
            secure password reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" autoComplete="off">
          <div>
            <label
              htmlFor="forgot-email"
              className="mb-2 block text-sm font-semibold text-slate-200"
            >
              Email Address
            </label>

            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />

              <input
                id="forgot-email"
                name="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 py-3.5 pl-12 pr-4 text-sm text-white shadow-inner outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10 disabled:opacity-60"
                placeholder="admin@example.com"
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                disabled={loading}
                required
              />
            </div>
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
                Sending Reset Link...
              </>
            ) : (
              <>
                <SendHorizontal className="h-5 w-5" />
                Send Reset Link
              </>
            )}
          </button>
        </form>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-sm leading-6 text-slate-400">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
          <p>
            For security, the same confirmation message is shown whether or
            not an account exists for the email entered.
          </p>
        </div>

        <div className="mt-6 border-t border-white/10 pt-6 text-center text-sm text-slate-400">
          Remember your password?{' '}
          <Link
            href="/admin/login"
            className="font-bold text-cyan-300 transition hover:text-cyan-200"
          >
            Sign In
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <ForgotPasswordForm />
    </Suspense>
  );
}