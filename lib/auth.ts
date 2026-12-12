export const SESSION_COOKIE = 'cs_admin_session';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();

  if (!secret || secret.length < 32) {
    throw new Error(
      'SESSION_SECRET environment variable is missing or too short. Set a strong SESSION_SECRET (at least 32 characters) in .env.local and in Netlify.'
    );
  }

  return secret;
}

// Simple in-memory rate limiter for brute-force protection.
// Key: IP address, Value: { count, resetAt }
const rateLimitStore = new Map<
  string,
  { count: number; resetAt: number }
>();

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

function cleanExpiredRateLimits(now: number) {
  for (const [ip, record] of rateLimitStore.entries()) {
    if (now > record.resetAt) {
      rateLimitStore.delete(ip);
    }
  }
}

/**
 * Checks whether an IP address has exceeded the allowed login attempts.
 * Returns true when the request should be blocked.
 */
export function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const safeIp = ip?.trim() || 'unknown';

  // Prevent the in-memory store from growing indefinitely.
  if (rateLimitStore.size > 1000) {
    cleanExpiredRateLimits(now);
  }

  const record = rateLimitStore.get(safeIp);

  if (!record || now > record.resetAt) {
    rateLimitStore.set(safeIp, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });

    return false;
  }

  record.count += 1;

  return record.count > RATE_LIMIT_MAX;
}

/**
 * Resets the rate limit for an IP address, normally after successful login.
 */
export function resetRateLimit(ip: string): void {
  rateLimitStore.delete(ip?.trim() || 'unknown');
}

/**
 * Signs a session token for the given email.
 *
 * Token format:
 * base64url("<email>;<timestamp>;<sha256(payload;secret)>")
 *
 * Web Crypto is used so this works in both Edge and Node.js runtimes.
 */
export async function signSession(email: string): Promise<string> {
  const normalizedEmail = email.trim().toLowerCase();
  const timestamp = Date.now().toString();
  const payload = `${normalizedEmail};${timestamp}`;
  const signature = await createSignature(payload);

  return encodeBase64Url(`${payload};${signature}`);
}

/**
 * Verifies a session token.
 * Returns the signed-in email when valid, otherwise null.
 */
export async function verifySession(
  token: string | undefined
): Promise<{ email: string } | null> {
  if (!token) {
    return null;
  }

  try {
    const decoded = decodeBase64Url(token);
    const parts = decoded.split(';');

    if (parts.length !== 3) {
      return null;
    }

    const [email, timestamp, signature] = parts;

    if (!email || !timestamp || !signature) {
      return null;
    }

    const issuedAt = Number(timestamp);

    if (!Number.isFinite(issuedAt)) {
      return null;
    }

    const now = Date.now();

    // Reject expired sessions and tokens dated in the future.
    if (issuedAt > now || now - issuedAt > SESSION_TTL_MS) {
      return null;
    }

    const expectedSignature = await createSignature(
      `${email};${timestamp}`
    );

    if (!timingSafeEqual(signature, expectedSignature)) {
      return null;
    }

    return {
      email: email.trim().toLowerCase(),
    };
  } catch {
    return null;
  }
}

async function createSignature(payload: string): Promise<string> {
  const data = new TextEncoder().encode(
    `${payload};${getSessionSecret()}`
  );

  const digest = await crypto.subtle.digest('SHA-256', data);

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }

  let difference = 0;

  for (let index = 0; index < a.length; index += 1) {
    difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }

  return difference === 0;
}

function encodeBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function decodeBase64Url(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(
    Math.ceil(normalized.length / 4) * 4,
    '='
  );

  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return new TextDecoder().decode(bytes);
}