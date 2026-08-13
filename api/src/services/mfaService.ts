/**
 * TOTP multi-factor authentication.
 *
 * Seeds are encrypted at rest (AES-256-GCM) rather than stored plainly, backup
 * codes are bcrypt-hashed and single-use, and an accepted TOTP step is recorded
 * so the same code cannot be replayed inside its ±30s acceptance window.
 */
import bcrypt from 'bcrypt';
import { query, withTransaction } from '../config/database.js';
import { encryptSecret, decryptSecret } from '../lib/crypto.js';
import { BCRYPT_SALT_ROUNDS, MFA_BACKUP_CODE_COUNT } from '../config/constants.js';
import {
  buildOtpauthUri,
  generateBackupCodes,
  generateTotpSecret,
  normalizeBackupCode,
  verifyTotp,
} from '../lib/totp.js';

export interface MfaStatus {
  enabled: boolean;
  pendingEnrolment: boolean;
  confirmedAt: string | null;
  lastUsedAt: string | null;
  backupCodesRemaining: number;
}

export interface EnrolmentChallenge {
  secret: string;
  otpauthUri: string;
}

export async function getMfaStatus(userId: string): Promise<MfaStatus> {
  const [mfa, codes] = await Promise.all([
    query(
      `SELECT confirmed_at, last_used_at FROM user_mfa WHERE user_id = $1`,
      [userId],
    ),
    query(
      `SELECT COUNT(*)::int AS remaining FROM user_mfa_backup_codes
        WHERE user_id = $1 AND used_at IS NULL`,
      [userId],
    ),
  ]);

  const row = mfa.rows[0];
  return {
    enabled: Boolean(row?.confirmed_at),
    pendingEnrolment: Boolean(row) && !row.confirmed_at,
    confirmedAt: row?.confirmed_at ?? null,
    lastUsedAt: row?.last_used_at ?? null,
    backupCodesRemaining: codes.rows[0]?.remaining ?? 0,
  };
}

/**
 * Create (or replace) an unconfirmed enrolment. The secret is returned exactly
 * once — the caller shows it as a QR code and never persists it client-side.
 */
export async function startEnrolment(userId: string, email: string): Promise<EnrolmentChallenge> {
  const secret = generateTotpSecret();
  const encrypted = encryptSecret(secret);

  await query(
    `INSERT INTO user_mfa (user_id, secret_ciphertext, secret_iv, secret_tag, confirmed_at, last_used_step)
     VALUES ($1, $2, $3, $4, NULL, NULL)
     ON CONFLICT (user_id) DO UPDATE SET
       secret_ciphertext = EXCLUDED.secret_ciphertext,
       secret_iv = EXCLUDED.secret_iv,
       secret_tag = EXCLUDED.secret_tag,
       confirmed_at = NULL,
       last_used_step = NULL,
       updated_at = NOW()`,
    [userId, encrypted.ciphertext, encrypted.iv, encrypted.tag],
  );

  return { secret, otpauthUri: buildOtpauthUri(secret, email) };
}

async function loadSecret(userId: string): Promise<{ secret: string; lastUsedStep: number | null } | null> {
  const result = await query(
    `SELECT secret_ciphertext, secret_iv, secret_tag, last_used_step
       FROM user_mfa WHERE user_id = $1`,
    [userId],
  );
  if (result.rows.length === 0) return null;

  const row = result.rows[0];
  return {
    secret: decryptSecret({
      ciphertext: row.secret_ciphertext,
      iv: row.secret_iv,
      tag: row.secret_tag,
    }),
    lastUsedStep: row.last_used_step != null ? Number(row.last_used_step) : null,
  };
}

/**
 * Confirm enrolment with a live code. Returns the one-time backup codes, which
 * are shown once and stored only as hashes.
 */
export async function confirmEnrolment(userId: string, code: string): Promise<string[]> {
  const stored = await loadSecret(userId);
  if (!stored) {
    throw new Error('No pending MFA enrolment. Start setup again.');
  }

  const result = verifyTotp(stored.secret, code, { minStep: stored.lastUsedStep });
  if (!result.valid) {
    throw new Error('That code is not valid. Check your authenticator and try again.');
  }

  const backupCodes = generateBackupCodes(MFA_BACKUP_CODE_COUNT);
  const hashes = await Promise.all(
    backupCodes.map((c) => bcrypt.hash(normalizeBackupCode(c), BCRYPT_SALT_ROUNDS)),
  );

  await withTransaction(async (client) => {
    await client.query(
      `UPDATE user_mfa
          SET confirmed_at = NOW(), last_used_step = $2, last_used_at = NOW(), updated_at = NOW()
        WHERE user_id = $1`,
      [userId, result.step],
    );
    await client.query(`UPDATE users SET mfa_enabled = true, updated_at = NOW() WHERE id = $1`, [userId]);
    await client.query(`DELETE FROM user_mfa_backup_codes WHERE user_id = $1`, [userId]);
    for (const hash of hashes) {
      await client.query(
        `INSERT INTO user_mfa_backup_codes (user_id, code_hash) VALUES ($1, $2)`,
        [userId, hash],
      );
    }
  });

  return backupCodes;
}

export type MfaVerificationMethod = 'totp' | 'backup_code';

export interface MfaVerificationResult {
  valid: boolean;
  method?: MfaVerificationMethod;
  backupCodesRemaining?: number;
}

/** Verify a login-time factor: a 6-digit TOTP, or a single-use backup code. */
export async function verifyMfaFactor(userId: string, code: string): Promise<MfaVerificationResult> {
  const stored = await loadSecret(userId);
  if (!stored) return { valid: false };

  const totp = verifyTotp(stored.secret, code, { minStep: stored.lastUsedStep });
  if (totp.valid) {
    await query(
      `UPDATE user_mfa SET last_used_step = $2, last_used_at = NOW(), updated_at = NOW() WHERE user_id = $1`,
      [userId, totp.step],
    );
    return { valid: true, method: 'totp' };
  }

  const candidate = normalizeBackupCode(code);
  if (candidate.length < 6) return { valid: false };

  const unused = await query(
    `SELECT id, code_hash FROM user_mfa_backup_codes WHERE user_id = $1 AND used_at IS NULL`,
    [userId],
  );

  for (const row of unused.rows) {
    if (await bcrypt.compare(candidate, row.code_hash)) {
      await query(`UPDATE user_mfa_backup_codes SET used_at = NOW() WHERE id = $1`, [row.id]);
      await query(
        `UPDATE user_mfa SET last_used_at = NOW(), updated_at = NOW() WHERE user_id = $1`,
        [userId],
      );
      return {
        valid: true,
        method: 'backup_code',
        backupCodesRemaining: unused.rows.length - 1,
      };
    }
  }

  return { valid: false };
}

export async function regenerateBackupCodes(userId: string): Promise<string[]> {
  const codes = generateBackupCodes(MFA_BACKUP_CODE_COUNT);
  const hashes = await Promise.all(
    codes.map((c) => bcrypt.hash(normalizeBackupCode(c), BCRYPT_SALT_ROUNDS)),
  );

  await withTransaction(async (client) => {
    await client.query(`DELETE FROM user_mfa_backup_codes WHERE user_id = $1`, [userId]);
    for (const hash of hashes) {
      await client.query(
        `INSERT INTO user_mfa_backup_codes (user_id, code_hash) VALUES ($1, $2)`,
        [userId, hash],
      );
    }
  });

  return codes;
}

export async function disableMfa(userId: string): Promise<void> {
  await withTransaction(async (client) => {
    await client.query(`DELETE FROM user_mfa_backup_codes WHERE user_id = $1`, [userId]);
    await client.query(`DELETE FROM user_mfa WHERE user_id = $1`, [userId]);
    await client.query(`UPDATE users SET mfa_enabled = false, updated_at = NOW() WHERE id = $1`, [userId]);
  });
}
