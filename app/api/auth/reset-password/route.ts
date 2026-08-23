import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/password';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, password } = body || {};

    console.log('[Auth ResetPassword] Request received');

    if (!token) {
      return NextResponse.json(
        { error: 'Reset token is required' },
        { status: 400 }
      );
    }

    if (!password) {
      return NextResponse.json(
        { error: 'New password is required' },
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

    // Dynamically import supabase server client
    const { createClient } = await import('@/lib/supabase-server');
    const supabase = await createClient();

    // Look up the reset token
    const { data: resetRecord, error: queryError } = await supabase
      .from('password_resets')
      .select('id, email, token, expires_at')
      .eq('token', token)
      .single();

    if (queryError || !resetRecord) {
      console.log('[Auth ResetPassword] Invalid or expired token');
      return NextResponse.json(
        { error: 'Invalid or expired reset token. Please request a new one.' },
        { status: 400 }
      );
    }

    // Check if the token has expired
    const expiresAt = new Date(resetRecord.expires_at).getTime();
    if (Date.now() > expiresAt) {
      console.log('[Auth ResetPassword] Token has expired');

      // Delete the expired token
      await supabase
        .from('password_resets')
        .delete()
        .eq('token', token);

      return NextResponse.json(
        { error: 'This reset link has expired. Please request a new one.' },
        { status: 400 }
      );
    }

    // Look up the admin user by email
    const { data: admin, error: adminError } = await supabase
      .from('admin_users')
      .select('id, email')
      .eq('email', resetRecord.email)
      .single();

    if (adminError || !admin) {
      console.log('[Auth ResetPassword] No admin found for email:', resetRecord.email);
      return NextResponse.json(
        { error: 'Account not found. Please contact support.' },
        { status: 400 }
      );
    }

    // Hash the new password
    const passwordHash = await hashPassword(password);
    console.log('[Auth ResetPassword] Password hashed successfully');

    // Update the admin's password
    const { error: updateError } = await supabase
      .from('admin_users')
      .update({ password_hash: passwordHash })
      .eq('id', admin.id);

    if (updateError) {
      console.error('[Auth ResetPassword] Error updating password:', updateError);
      return NextResponse.json(
        { error: 'Failed to update password. Please try again.' },
        { status: 500 }
      );
    }

    // Delete the used token
    const { error: deleteError } = await supabase
      .from('password_resets')
      .delete()
      .eq('token', token);

    if (deleteError) {
      console.error('[Auth ResetPassword] Error deleting used token:', deleteError);
      // Non-fatal - token will expire naturally
    }

    console.log('[Auth ResetPassword] Password reset successful for:', admin.email);

    return NextResponse.json({
      success: true,
      message: 'Password reset successfully. Please sign in with your new password.',
    });
  } catch (error) {
    console.error('[Auth ResetPassword] Error:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}