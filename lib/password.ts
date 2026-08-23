import bcrypt from 'bcryptjs';

/**
 * Hash a plain-text password using bcrypt.
 * Only used in Node.js runtime (API routes), not in Edge runtime (proxy).
 */
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

/**
 * Verify a plain-text password against a bcrypt hash.
 * Only used in Node.js runtime (API routes), not in Edge runtime (proxy).
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}