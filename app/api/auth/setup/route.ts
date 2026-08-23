import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/password';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body || {};

    console.log('[Auth Setup] Attempting first-time admin setup for email:', email);

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address' },
        { status: 400 }
      );
    }

    // Validate password strength
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // Dynamically import supabase server client (avoids edge runtime issues)
    const { createClient } = await import('@/lib/supabase-server');
    const supabase = await createClient();

    // Check if any admin already exists
    const { data: existingAdmins, error: checkError } = await supabase
      .from('admin_users')
      .select('id')
      .limit(1);

    if (checkError) {
      console.error('[Auth Setup] Error checking existing admins:', checkError);
      
      // If the table doesn't exist yet, we can still proceed with setup
      // since the table will be created by the user in Supabase
      const isTableMissing = checkError.code === '42P01' || 
        (checkError.message && checkError.message.includes('does not exist'));
      
      if (!isTableMissing) {
        return NextResponse.json(
          { error: 'Failed to check admin status. Please ensure the admin_users table exists.' },
          { status: 500 }
        );
      }
      
      console.log('[Auth Setup] admin_users table not found, proceeding with setup');
    }

    if (existingAdmins && existingAdmins.length > 0) {
      console.log('[Auth Setup] Admin already exists, rejecting setup attempt');
      return NextResponse.json(
        { error: 'Admin account already exists. Please use the login page.' },
        { status: 409 }
      );
    }

    // Hash the password before storing
    const passwordHash = await hashPassword(password);
    console.log('[Auth Setup] Password hashed successfully');

    // Create the admin user
    const { data: newAdmin, error: insertError } = await supabase
      .from('admin_users')
      .insert({
        email: email.toLowerCase().trim(),
        password_hash: passwordHash,
      })
      .select('id, email, created_at')
      .single();

    if (insertError) {
      console.error('[Auth Setup] Error creating admin:', insertError);
      return NextResponse.json(
        { error: 'Failed to create admin account. Please try again.' },
        { status: 500 }
      );
    }

    console.log('[Auth Setup] Admin created successfully:', newAdmin?.email);
    return NextResponse.json({
      success: true,
      message: 'Admin account created successfully. Please sign in.',
      admin: {
        email: newAdmin?.email,
        created_at: newAdmin?.created_at,
      },
    });
  } catch (error) {
    console.error('[Auth Setup] Error:', error);
    return NextResponse.json(
      { error: 'Failed to process setup request' },
      { status: 500 }
    );
  }
}