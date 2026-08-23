import { NextRequest, NextResponse } from 'next/server';
import { signSession, SESSION_COOKIE, isRateLimited, resetRateLimit } from '@/lib/auth';
import { verifyPassword } from '@/lib/password';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body || {};

    console.log('[Auth Login] Attempting login for email:', email);

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Get client IP for rate limiting
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';

    // Rate limiting: block after 5 failed attempts per 15 minutes
    if (isRateLimited(ip)) {
      console.log('[Auth Login] Rate limit exceeded for IP:', ip);
      return NextResponse.json(
        { error: 'Too many login attempts. Please try again later.' },
        { status: 429 }
      );
    }

    // Dynamically import supabase server client
    const { createClient } = await import('@/lib/supabase-server');
    const supabase = await createClient();

    // Look up the admin user by email
    const { data: admin, error: queryError } = await supabase
      .from('admin_users')
      .select('id, email, password_hash')
      .eq('email', email.toLowerCase().trim())
      .single();

    if (queryError || !admin) {
      console.log('[Auth Login] No admin found for email:', email);
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Verify the password against the stored bcrypt hash
    const isValid = await verifyPassword(password, admin.password_hash);

    if (!isValid) {
      console.log('[Auth Login] Invalid password for email:', email);
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Reset rate limit on successful login
    resetRateLimit(ip);

    // Create a signed session token
    const token = await signSession(admin.email);

    // Set the session cookie
    const response = NextResponse.json({
      success: true,
      email: admin.email,
      message: 'Login successful',
    });

    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    console.log('[Auth Login] Login successful for email:', admin.email);
    return response;
  } catch (error) {
    console.error('[Auth Login] Error:', error);
    return NextResponse.json(
      { error: 'Failed to process login request' },
      { status: 500 }
    );
  }
}