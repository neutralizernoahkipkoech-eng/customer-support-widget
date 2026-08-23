import { type NextRequest, NextResponse } from 'next/server';
import { verifySession, SESSION_COOKIE } from '@/lib/auth';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  console.log(`[Proxy] Processing: ${pathname}`);

  // Verify the local session cookie
  const sessionToken = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySession(sessionToken);
  const isAuthenticated = session !== null;

  // Allow public admin paths without authentication
  const isPublicAdminPath =
    pathname.startsWith('/admin/login') ||
    pathname.startsWith('/admin/setup') ||
    pathname.startsWith('/admin/forgot-password') ||
    pathname.startsWith('/admin/reset-password');

  // Protect /admin routes but allow public paths
  if (pathname.startsWith('/admin') && !isPublicAdminPath) {
    console.log(`[Proxy] Protect check for ${pathname}: authenticated = ${isAuthenticated}`);

    if (!isAuthenticated) {
      console.log(`[Proxy] No session, redirecting to /admin/login from ${pathname}`);
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    }

    console.log(`[Proxy] Session valid for ${session?.email}, allowing access to ${pathname}`);
  }

  // If logged in and visiting login page, redirect to dashboard
  if (pathname.startsWith('/admin/login')) {
    console.log(`[Proxy] Login page check: authenticated = ${isAuthenticated}`);

    if (isAuthenticated) {
      console.log(`[Proxy] User already logged in, redirecting to /admin/dashboard`);
      const url = request.nextUrl.clone();
      url.pathname = '/admin/dashboard';
      return NextResponse.redirect(url);
    }
  }

  // If logged in and visiting setup page, redirect to dashboard
  if (pathname.startsWith('/admin/setup')) {
    console.log(`[Proxy] Setup page check: authenticated = ${isAuthenticated}`);

    if (isAuthenticated) {
      console.log(`[Proxy] User already logged in, redirecting to /admin/dashboard`);
      const url = request.nextUrl.clone();
      url.pathname = '/admin/dashboard';
      return NextResponse.redirect(url);
    }
  }

  // If logged in and visiting forgot-password page, redirect to dashboard
  if (pathname.startsWith('/admin/forgot-password')) {
    console.log(`[Proxy] Forgot password page check: authenticated = ${isAuthenticated}`);

    if (isAuthenticated) {
      console.log(`[Proxy] User already logged in, redirecting to /admin/dashboard`);
      const url = request.nextUrl.clone();
      url.pathname = '/admin/dashboard';
      return NextResponse.redirect(url);
    }
  }

  // If logged in and visiting reset-password page, redirect to dashboard
  if (pathname.startsWith('/admin/reset-password')) {
    console.log(`[Proxy] Reset password page check: authenticated = ${isAuthenticated}`);

    if (isAuthenticated) {
      console.log(`[Proxy] User already logged in, redirecting to /admin/dashboard`);
      const url = request.nextUrl.clone();
      url.pathname = '/admin/dashboard';
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};