import { NextRequest, NextResponse } from 'next/server';
import { createMiddlewareClient } from '@/lib/supabase-server';

function getSafeRedirectPath(value: string | null): string {
  if (
    !value ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\')
  ) {
    return '/admin/dashboard';
  }

  return value;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = getSafeRedirectPath(searchParams.get('next'));

  if (code) {
    const { supabase, response } =
      createMiddlewareClient(request);

    const { error } =
      await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const redirectResponse = NextResponse.redirect(
        `${origin}${next}`
      );

      // Preserve any Supabase session cookies created during
      // the code exchange.
      response.cookies.getAll().forEach((cookie) => {
        redirectResponse.cookies.set(cookie);
      });

      return redirectResponse;
    }

    console.error('[Auth Callback] Code exchange failed:', error);
  }

  return NextResponse.redirect(
    `${origin}/admin/login?error=auth_callback_failed`
  );
}