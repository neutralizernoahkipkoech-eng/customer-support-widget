import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('config')
      .select('admin_password')
      .eq('id', 1)
      .single();

    if (error) {
      // Table or row doesn't exist yet - setup needed
      console.error('Supabase config fetch error:', error);
      return NextResponse.json({ setupNeeded: true });
    }

    const setupNeeded = !data.admin_password;
    return NextResponse.json({ setupNeeded, hasEnvPassword: !!process.env.ADMIN_PASSWORD });
  } catch (error) {
    console.error('Setup check error:', error);
    return NextResponse.json({ setupNeeded: true });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();

    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    // Check if password already exists (can't overwrite via setup)
    const { data: existing } = await supabase
      .from('config')
      .select('admin_password')
      .eq('id', 1)
      .single();

    if (existing?.admin_password) {
      return NextResponse.json(
        { error: 'Admin password already configured. Please login instead.' },
        { status: 400 }
      );
    }

    // Upsert: insert row if not exists, update if exists
    const { error } = await supabase
      .from('config')
      .upsert(
        { id: 1, admin_password: password },
        { onConflict: 'id' }
      );

    if (error) {
      console.error('Supabase setup error:', error);
      return NextResponse.json(
        { error: 'Failed to save password' },
        { status: 500 }
      );
    }

    // Auto-login: set auth cookie
    const response = NextResponse.json({ success: true });
    response.cookies.set('admin-auth', 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json(
      { error: 'Setup failed' },
      { status: 500 }
    );
  }
}