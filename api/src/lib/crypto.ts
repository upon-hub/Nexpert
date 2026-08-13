/**
 * Symmetric encryption for secrets we must be able to read back (SMTP
 * passwords, TOTP seeds) and one-way hashing for secrets we never need to
 * recover (reset tokens, backup codes).
 *
 * Rules of the road:
 *   - Anything emailed or shown once and then only compared -> hashSecret().
 *   - Anything we have to replay to a third party -> encryptSecret().
 *   - Never log either form.
 */
import {
  createHash,
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY_SALT = 'nexpert-secret-encryption-v1';
const MIN_KEY_MATERIAL_LENGTH = 32;

export interface EncryptedValue {
  ciphertext: string;
  iv: string;
  tag: string;
}

let cachedKey: Buffer | null = null;

/**
 * Derive the 32-byte data key from ENCRYPTION_KEY. Accepts a 64-char hex key,
 * a 32-byte base64 key, or any passphrase of at least 32 characters (stretched
 * with scrypt). Throws on first use if the variable is missing — deliberately
 * lazy so a deployment that never touches stored secrets still boots.
 */
function getKey(): Buffer {
  if (cachedKey) return cachedKey;

  const raw = process.env.ENCRYPTION_KEY;
  if (!raw || raw.length < MIN_KEY_MATERIAL_LENGTH) {
    throw new Error(
      'ENCRYPTION_KEY must be set to at least 32 characters before storing or reading encrypted secrets. ' +
        'Generate one with: openssl rand -hex 32',
    );
  }

  if (/^[0-9a-fA-F]{64}$/.test(raw)) {
    cachedKey = Buffer.from(raw, 'hex');
  } else {
    cachedKey = scryptSync(raw, KEY_SALT, 32);
  }

  return cachedKey;
}

/** True when ENCRYPTION_KEY is usable, so callers can degrade gracefully. */
export function encryptionAvailable(): boolean {
  try {
    getKey();
    return true;
  } catch {
    return false;
  }
}

export function encryptSecret(plaintext: string): EncryptedValue {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, getKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);

  return {
    ciphertext: ciphertext.toString('base64'),
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
  };
}

export function decryptSecret(value: EncryptedValue): string {
  const decipher = createDecipheriv(ALGORITHM, getKey(), Buffer.from(value.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(value.tag, 'base64'));
  return Buffer.concat([
    decipher.update(Buffer.from(value.ciphertext, 'base64')),
    decipher.final(),
  ]).toString('utf8');
}

/** SHA-256 hex. For high-entropy tokens only — never for passwords. */
export function hashSecret(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

/** Constant-time comparison of two hex digests of equal length. */
export function secretsMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/** URL-safe random token, `bytes` bytes of entropy. */
export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}
