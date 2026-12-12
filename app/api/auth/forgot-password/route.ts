import { NextRequest, NextResponse } from 'next/server';
import { resend } from '@/lib/resend';

const GENERIC_MESSAGE =
  'If an account exists, a reset link has been sent.';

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

    if (!email) {
      return jsonResponse(
        { error: 'Email is required.' },
        400
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email) || email.length > 320) {
      return jsonResponse({ message: GENERIC_MESSAGE });
    }

    const { createClient } = await import('@/lib/supabase-server');
    const supabase = await createClient();

    const { data: user, error: userError } = await supabase
      .from('admin_users')
      .select('email')
      .eq('email', email)
      .maybeSingle();

    if (userError) {
      console.error(
        '[Forgot Password] Failed to check admin user:',
        userError
      );

      return jsonResponse(
        { error: 'Failed to send reset email.' },
        500
      );
    }

    if (!user) {
      return jsonResponse({ message: GENERIC_MESSAGE });
    }

    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    const { error: insertError } = await supabase
      .from('password_resets')
      .insert({
        email,
        token,
        expires_at: expiresAt.toISOString(),
      });

    if (insertError) {
      console.error(
        '[Forgot Password] Failed to save reset token:',
        insertError
      );

      return jsonResponse(
        { error: 'Failed to send reset email.' },
        500
      );
    }

    if (!resend) {
      console.error(
        '[Forgot Password] RESEND_API_KEY is not configured.'
      );

      return jsonResponse(
        { error: 'Failed to send reset email.' },
        500
      );
    }

    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    ).replace(/\/$/, '');

    const resetLink =
      `${siteUrl}/admin/reset-password?token=${encodeURIComponent(token)}`;

    const { error: emailError } = await resend.emails.send({
      from:
        process.env.RESEND_FROM_EMAIL ||
        'Customer Support <onboarding@resend.dev>',
      to: email,
      subject: 'Reset Your Password',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
          <h2 style="color: #2563eb;">Password Reset Request</h2>

          <p>
            You requested to reset your password.
            Click the button below to create a new password:
          </p>

          <a
            href="${resetLink}"
            style="display: inline-block; background: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0;"
          >
            Reset Password
          </a>

          <p>This link expires in 1 hour.</p>

          <p style="color: #6b7280; font-size: 12px;">
            If you did not request this, you can ignore this email.
          </p>
        </div>
      `,
      text: [
        'Password Reset Request',
        '',
        'Use the following link to create a new password:',
        resetLink,
        '',
        'This link expires in 1 hour.',
        'If you did not request this, you can ignore this email.',
      ].join('\n'),
    });

    if (emailError) {
      console.error(
        '[Forgot Password] Failed to send email:',
        emailError
      );

      return jsonResponse(
        { error: 'Failed to send reset email.' },
        500
      );
    }

    return jsonResponse({ message: GENERIC_MESSAGE });
  } catch (error) {
    console.error('[Forgot Password] Error:', error);

    return jsonResponse(
      { error: 'Failed to send reset email.' },
      500
    );
  }
}