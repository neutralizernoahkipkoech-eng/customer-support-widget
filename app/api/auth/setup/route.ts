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
        { error: 'Please enter a valid email address.' },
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

    const { data: existingAdmins, error: checkError } = await supabase
      .from('admin_users')
      .select('id')
      .limit(1);

    if (checkError) {
      console.error(
        '[Auth Setup] Error checking existing admins:',
        checkError
      );

      const isTableMissing =
        checkError.code === '42P01' ||
        checkError.message?.includes('does not exist');

      if (!isTableMissing) {
        return jsonResponse(
          {
            error:
              'Failed to check admin status. Please ensure the admin_users table exists.',
          },
          500
        );
      }

      console.warn(
        '[Auth Setup] admin_users table was not found.'
      );
    }

    if (existingAdmins && existingAdmins.length > 0) {
      return jsonResponse(
        {
          error:
            'Admin account already exists. Please use the login page.',
        },
        409
      );
    }

    const passwordHash = await hashPassword(password);

    const { data: newAdmin, error: insertError } = await supabase
      .from('admin_users')
      .insert({
        email,
        password_hash: passwordHash,
      })
      .select('id, email, created_at')
      .single();

    if (insertError) {
      console.error(
        '[Auth Setup] Error creating admin:',
        insertError
      );

      if (insertError.code === '23505') {
        return jsonResponse(
          {
            error:
              'Admin account already exists. Please use the login page.',
          },
          409
        );
      }

      return jsonResponse(
        {
          error:
            'Failed to create admin account. Please try again.',
        },
        500
      );
    }

    return jsonResponse(
      {
        success: true,
        message:
          'Admin account created successfully. Please sign in.',
        admin: {
          email: newAdmin?.email,
          created_at: newAdmin?.created_at,
        },
      },
      201
    );
  } catch (error) {
    console.error('[Auth Setup] Error:', error);

    return jsonResponse(
      { error: 'Failed to process setup request.' },
      500
    );
  }
}