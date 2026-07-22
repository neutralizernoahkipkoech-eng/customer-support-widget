import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();

    if (!password) {
      return NextResponse.json(
        { error: 'Password is required' },
        { status: 400 }
      );
    }

    // First check password from Supabase config table
    const { data: configData, error: configError } = await supabase
      .from('config')
      .select('admin_password')
      .eq('id', 1)
      .single();

    let passwordMatch = false;

    // Check Supabase password first
    if (!configError && configData?.admin_password) {
      passwordMatch = password === configData.admin_password;
    }

    // Fallback to env variable if Supabase password is not set
    if (!passwordMatch) {
      const envPassword = process.env.ADMIN_PASSWORD;
      if (envPassword) {
        passwordMatch = password === envPassword;
      }
    }

    if (!passwordMatch) {
      return NextResponse.json(
        { error: 'Invalid password' },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ success: true });

    // Set the auth cookie (expires in 24 hours)
    response.cookies.set('admin-auth', 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    );
  }
}