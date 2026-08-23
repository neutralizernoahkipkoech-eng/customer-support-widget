import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Dynamically import supabase server client
    const { createClient } = await import('@/lib/supabase-server');
    const supabase = await createClient();

    // Check if user exists
    const { data: user } = await supabase
      .from('admin_users')
      .select('email')
      .eq('email', email.toLowerCase().trim())
      .single();

    if (!user) {
      // Don't reveal if user exists or not (security)
      return NextResponse.json({ 
        message: 'If an account exists, a reset link has been sent' 
      });
    }

    // Generate reset token
    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour

    // Save token to database
    const { error: insertError } = await supabase
      .from('password_resets')
      .insert({
        email: email.toLowerCase().trim(),
        token,
        expires_at: expiresAt.toISOString()
      });

    if (insertError) {
      console.error('Failed to save reset token:', insertError);
      throw insertError;
    }

    // Initialize Resend
    const resend = new Resend(process.env.RESEND_API_KEY);

    // Send email
    const resetLink = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/admin/reset-password?token=${token}`;

    await resend.emails.send({
      from: 'Customer Support <onboarding@resend.dev>',
      to: email,
      subject: 'Reset Your Password',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Password Reset Request</h2>
          <p>You requested to reset your password. Click the button below to create a new password:</p>
          <a href="${resetLink}" 
             style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0;">
            Reset Password
          </a>
          <p>This link expires in 1 hour.</p>
          <p style="color: #6b7280; font-size: 12px;">If you didn't request this, you can ignore this email.</p>
        </div>
      `
    });

    console.log('Password reset email sent to:', email);

    return NextResponse.json({ 
      message: 'If an account exists, a reset link has been sent' 
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'Failed to send reset email' },
      { status: 500 }
    );
  }
}