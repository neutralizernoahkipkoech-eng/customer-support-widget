'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle, ShieldCheck } from 'lucide-react';
import AdminDashboard from '@/components/AdminDashboard';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/check', {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
        });

        if (res.ok) {
          setIsAuthenticated(true);
        } else {
          router.replace('/admin/login');
        }
      } catch (err) {
        console.error('[AdminDashboardPage] Auth check error:', err);
        router.replace('/admin/login');
      }
    };

    checkAuth();
  }, [router]);

  if (isAuthenticated === null) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-5 text-white">
        <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/20 blur-3xl" />

        <section
          className="relative w-full max-w-sm rounded-3xl border border-white/10 bg-slate-900/90 p-8 text-center shadow-2xl shadow-black/40 backdrop-blur-xl"
          role="status"
          aria-live="polite"
          aria-label="Checking administrator session"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-lg shadow-cyan-500/25">
            <ShieldCheck className="h-8 w-8" />
          </div>

          <h1 className="mt-6 text-xl font-black tracking-tight">
            Secure Admin Dashboard
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Verifying your administrator session before opening the dashboard.
          </p>

          <div className="mt-7 flex items-center justify-center gap-2 text-sm font-semibold text-cyan-300">
            <LoaderCircle className="h-5 w-5 animate-spin" />
            Checking authentication...
          </div>

          <div className="mt-7 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-cyan-400 to-blue-600" />
          </div>
        </section>
      </main>
    );
  }

  return <AdminDashboard />;
}