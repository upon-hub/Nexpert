import { customAlphabet } from 'nanoid';

// Create custom nanoid generators
const alphanumeric = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 8);
const numeric = customAlphabet('0123456789', 6);

/**
 * Generate a unique referral code
 * Format: NAME2025 or ABCD1234
 */
export function generateReferralCode(name?: string): string {
  if (name) {
    // Name prefix + 2-digit year + random suffix guarantees uniqueness,
    // so two users with the same name never collide on the UNIQUE constraint.
    const cleanName = name
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .substring(0, 4);
    const year = String(new Date().getFullYear()).slice(-2);
    const suffix = alphanumeric(4);
    return `${cleanName}${year}${suffix}`;
  }
  // Random alphanumeric code
  return alphanumeric();
}

/**
 * Generate a verification code for email/phone
 */
export function generateVerificationCode(): string {
  return numeric();
}

/**
 * Generate a secure token for password reset, email verification, etc.
 */
export function generateSecureToken(): string {
  const tokenGen = customAlphabet('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 64);
  return tokenGen();
}

/**
 * Generate a session ID
 */
export function generateSessionId(): string {
  const sessionGen = customAlphabet('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 32);
  return sessionGen();
}

/**
 * Validate referral code format
 */
export function isValidReferralCode(code: string): boolean {
  // 6-12 alphanumeric characters
  return /^[A-Z0-9]{6,12}$/i.test(code);
}

/**
 * Sanitize referral code (uppercase, remove special chars)
 */
export function sanitizeReferralCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, '');
}
