export const SESSION_COOKIE = 'cs_admin_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const SESSION_SECRET = process.env.SESSION_SECRET || 'cs-widget-secret-key';

// Simple in-memory rate limiter for brute force protection
// Key: IP address, Value: { count, resetAt }
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 5; // Max attempts
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

/**
 * Rate limiting: check if an IP has exceeded the allowed login attempts.
 * Returns true if the request should be blocked.
 */
export function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(ip);

  if (!record || now > record.resetAt) {
    // Reset the window
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  record.count += 1;
  if (record.count > RATE_LIMIT_MAX) {
    return true;
  }

  return false;
}

/**
 * Reset the rate limit for an IP (e.g., after successful login).
 */
export function resetRateLimit(ip: string): void {
  rateLimitStore.delete(ip);
}

/**
 * Signs a session token for the given email.
 * Token format: base64url("<email>;<timestamp>;<sha256(payload:secret)>")
 * Uses the Web Crypto API (crypto.subtle) so it works in both the
 * Edge runtime (proxy) and the Node.js runtime (API routes).
 */
export async function signSession(email: string): Promise<string> {
  const timestamp = Date.now().toString();
  const payload = `${email};${timestamp}`;
  const signature = await createSignature(payload);
  return encodeBase64Url(`${payload};${signature}`);
}

/**
 * Verifies a session token. Returns the signed-in email if valid, otherwise null.
 */
export async function verifySession(token: string | undefined): Promise<{ email: string } | null> {
  if (!token) return null;
  try {
    const decoded = decodeBase64Url(token);
    const parts = decoded.split(';');
    const email = parts[0];
    const timestamp = parts[1];
    const signature = parts[2];
    if (!email || !timestamp || !signature) return null;
    if (Date.now() - Number(timestamp) > SESSION_TTL_MS) return null;
    const expected = await createSignature(`${email};${timestamp}`);
    if (signature !== expected) return null;
    return { email };
  } catch {
    return null;
  }
}

async function createSignature(payload: string): Promise<string> {
  const data = new TextEncoder().encode(`${payload};${SESSION_SECRET}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function encodeBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}