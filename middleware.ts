import { type NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  console.log(`[Middleware] Processing: ${pathname}`);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          const allCookies = request.cookies.getAll();
          return allCookies;
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        },
      },
    }
  );

  // Protect /admin routes but allow /admin/login
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    console.log(`[Middleware] Protect check for ${pathname}: user = ${user?.email ?? 'null'}`);

    if (!user) {
      console.log(`[Middleware] No user, redirecting to /admin/login from ${pathname}`);
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    }
    
    console.log(`[Middleware] User authenticated: ${user.email}, allowing access to ${pathname}`);
  }

  // If logged in and visiting login page, redirect to admin
  if (pathname.startsWith('/admin/login')) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    console.log(`[Middleware] Login page check: user = ${user?.email ?? 'null'}`);

    if (user) {
      console.log(`[Middleware] User already logged in, redirecting to /admin`);
      const url = request.nextUrl.clone();
      url.pathname = '/admin';
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};