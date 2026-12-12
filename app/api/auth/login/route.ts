import { NextRequest, NextResponse } from 'next/server';
import {
  signSession,
  SESSION_COOKIE,
  isRateLimited,
  resetRateLimit,
} from '@/lib/auth';
import { verifyPassword } from '@/lib/password';

const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

function jsonResponse(
  body: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');

  return (
    forwardedFor?.split(',')[0]?.trim() ||
    realIp?.trim() ||
    'unknown'
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    const email =
      typeof body?.email === 'string'
        ? body.email.trim().toLowerCase()
        : '';

    const password =
      typeof body?.password === 'string' ? body.password : '';

    if (!email || !password) {
      return jsonResponse(
        { error: 'Email and password are required.' },
        400
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email) || email.length > 320) {
      return jsonResponse(
        { error: 'Invalid email or password.' },
        401
      );
    }

    if (password.length > 200) {
      return jsonResponse(
        { error: 'Invalid email or password.' },
        401
      );
    }

    const ip = getClientIp(request);

    if (isRateLimited(ip)) {
      console.warn('[Auth Login] Rate limit exceeded for IP:', ip);

      return jsonResponse(
        {
          error:
            'Too many login attempts. Please try again in 15 minutes.',
        },
        429
      );
    }

    const { createClient } = await import('@/lib/supabase-server');
    const supabase = await createClient();

    const { data: admin, error: queryError } = await supabase
      .from('admin_users')
      .select('id, email, password_hash')
      .eq('email', email)
      .single();

    if (queryError || !admin) {
      return jsonResponse(
        { error: 'Invalid email or password.' },
        401
      );
    }

    const isValid = await verifyPassword(
      password,
      admin.password_hash
    );

    if (!isValid) {
      return jsonResponse(
        { error: 'Invalid email or password.' },
        401
      );
    }

    resetRateLimit(ip);

    const token = await signSession(admin.email);

    const response = jsonResponse({
      success: true,
      email: admin.email,
      message: 'Login successful.',
    });

    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS,
      priority: 'high',
    });

    return response;
  } catch (error) {
    console.error('[Auth Login] Error:', error);

    return jsonResponse(
      { error: 'Failed to process login request.' },
      500
    );
  }
}