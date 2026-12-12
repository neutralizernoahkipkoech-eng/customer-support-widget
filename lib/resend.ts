import { Resend } from 'resend';

const apiKey = process.env.RESEND_API_KEY?.trim();

if (!apiKey && process.env.NODE_ENV === 'production') {
  console.warn(
    '[Resend] RESEND_API_KEY is not configured. Email notifications will be disabled.'
  );
}

export const resend = apiKey ? new Resend(apiKey) : null;