import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

/**
 * Hashes a plain-text password using bcrypt.
 * Only used in the Node.js runtime, not in the Edge runtime.
 */
export async function hashPassword(
  password: string
): Promise<string> {
  if (!password) {
    throw new Error('Password is required.');
  }

  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Verifies a plain-text password against a bcrypt hash.
 * Only used in the Node.js runtime, not in the Edge runtime.
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  if (!password || !hash) {
    return false;
  }

  try {
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}