import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/password';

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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    const token =
      typeof body?.token === 'string' ? body.token.trim() : '';

    const password =
      typeof body?.password === 'string' ? body.password : '';

    if (!token) {
      return jsonResponse(
        { error: 'Reset token is required.' },
        400
      );
    }

    if (!password) {
      return jsonResponse(
        { error: 'New password is required.' },
        400
      );
    }

    if (password.length < 6) {
      return jsonResponse(
        {
          error:
            'Password must be at least 6 characters long.',
        },
        400
      );
    }

    if (password.length > 200) {
      return jsonResponse(
        { error: 'Password is too long.' },
        400
      );
    }

    const { createClient } = await import('@/lib/supabase-server');
    const supabase = await createClient();

    const { data: resetRecord, error: queryError } = await supabase
      .from('password_resets')
      .select('id, email, token, expires_at')
      .eq('token', token)
      .maybeSingle();

    if (queryError || !resetRecord) {
      return jsonResponse(
        {
          error:
            'Invalid or expired reset token. Please request a new one.',
        },
        400
      );
    }

    const expiresAt = new Date(resetRecord.expires_at).getTime();

    if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
      await supabase
        .from('password_resets')
        .delete()
        .eq('token', token);

      return jsonResponse(
        {
          error:
            'This reset link has expired. Please request a new one.',
        },
        400
      );
    }

    const { data: admin, error: adminError } = await supabase
      .from('admin_users')
      .select('id, email')
      .eq('email', resetRecord.email)
      .maybeSingle();

    if (adminError || !admin) {
      return jsonResponse(
        {
          error:
            'Account not found. Please contact support.',
        },
        400
      );
    }

    const passwordHash = await hashPassword(password);

    const { error: updateError } = await supabase
      .from('admin_users')
      .update({
        password_hash: passwordHash,
      })
      .eq('id', admin.id);

    if (updateError) {
      console.error(
        '[Auth ResetPassword] Error updating password:',
        updateError
      );

      return jsonResponse(
        {
          error:
            'Failed to update password. Please try again.',
        },
        500
      );
    }

    const { error: deleteError } = await supabase
      .from('password_resets')
      .delete()
      .eq('token', token);

    if (deleteError) {
      console.error(
        '[Auth ResetPassword] Error deleting used token:',
        deleteError
      );
    }

    return jsonResponse({
      success: true,
      message:
        'Password reset successfully. Please sign in with your new password.',
    });
  } catch (error) {
    console.error('[Auth ResetPassword] Error:', error);

    return jsonResponse(
      { error: 'Failed to process request.' },
      500
    );
  }
}