/**
 * RFC 4648 base32 + RFC 6238 TOTP, implemented on node:crypto so MFA does not
 * pull in a dependency. Compatible with Google Authenticator, 1Password, Authy:
 * SHA-1, 6 digits, 30-second step.
 */
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export const TOTP_DIGITS = 6;
export const TOTP_STEP_SECONDS = 30;
/** Codes from ±1 step are accepted, covering ~30s of client clock drift. */
export const TOTP_WINDOW = 1;

export function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = '';

  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }

  return output;
}

export function base32Decode(input: string): Buffer {
  const normalized = input.toUpperCase().replace(/=+$/, '').replace(/\s+/g, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (const char of normalized) {
    const index = BASE32_ALPHABET.indexOf(char);
    if (index === -1) {
      throw new Error('Invalid base32 character in TOTP secret');
    }
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }

  return Buffer.from(bytes);
}

/** 20 bytes of entropy, the RFC 4226 recommended HMAC-SHA1 key size. */
export function generateTotpSecret(): string {
  return base32Encode(randomBytes(20));
}

export function currentStep(atMs: number = Date.now()): number {
  return Math.floor(atMs / 1000 / TOTP_STEP_SECONDS);
}

export function generateTotp(secretBase32: string, step: number): string {
  const key = base32Decode(secretBase32);
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));

  const digest = createHmac('sha1', key).update(counter).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary =
    ((digest[offset] & 0x7f) << 24) |
    ((digest[offset + 1] & 0xff) << 16) |
    ((digest[offset + 2] & 0xff) << 8) |
    (digest[offset + 3] & 0xff);

  return (binary % 10 ** TOTP_DIGITS).toString().padStart(TOTP_DIGITS, '0');
}

export interface TotpVerification {
  valid: boolean;
  /** Step the code matched; persist it to stop the same code being replayed. */
  step?: number;
}

/**
 * Verify a user-supplied code against the secret. `minStep` (the last accepted
 * step for this user) makes a previously used code unusable even while it is
 * still inside the acceptance window.
 */
export function verifyTotp(
  secretBase32: string,
  code: string,
  opts: { minStep?: number | null; atMs?: number } = {},
): TotpVerification {
  const cleaned = (code || '').replace(/\s+/g, '');
  if (!/^\d{6}$/.test(cleaned)) return { valid: false };

  const now = currentStep(opts.atMs ?? Date.now());

  for (let offset = -TOTP_WINDOW; offset <= TOTP_WINDOW; offset++) {
    const step = now + offset;
    if (opts.minStep != null && step <= opts.minStep) continue;

    const expected = Buffer.from(generateTotp(secretBase32, step), 'utf8');
    const provided = Buffer.from(cleaned, 'utf8');
    if (expected.length === provided.length && timingSafeEqual(expected, provided)) {
      return { valid: true, step };
    }
  }

  return { valid: false };
}

/** otpauth:// URI for the QR code shown during enrolment. */
export function buildOtpauthUri(secretBase32: string, accountEmail: string, issuer = 'Nexpert'): string {
  const label = encodeURIComponent(`${issuer}:${accountEmail}`);
  const params = new URLSearchParams({
    secret: secretBase32,
    issuer,
    algorithm: 'SHA1',
    digits: String(TOTP_DIGITS),
    period: String(TOTP_STEP_SECONDS),
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}

/** Human-friendly one-time recovery codes, e.g. "K7F2-9QXA". */
export function generateBackupCodes(count = 10): string[] {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const codes: string[] = [];

  for (let i = 0; i < count; i++) {
    const bytes = randomBytes(8);
    let code = '';
    for (let j = 0; j < 8; j++) {
      code += alphabet[bytes[j] % alphabet.length];
      if (j === 3) code += '-';
    }
    codes.push(code);
  }

  return codes;
}

export function normalizeBackupCode(code: string): string {
  return (code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}
