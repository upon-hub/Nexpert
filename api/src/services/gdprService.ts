// GDPR Compliance and PII Security Service
// Handles data protection, consent management, and user data rights

import { pool } from '../config/database.js';
import crypto from 'crypto';

// PII field encryption key - must be set in environment; no default to avoid unrecoverable data after restart
function getEncryptionKey(): string {
  const key = process.env.PII_ENCRYPTION_KEY;
  if (!key || key.length < 32) {
    throw new Error('PII_ENCRYPTION_KEY must be set and at least 32 characters (e.g. 32-byte hex). Refusing to use random default.');
  }
  return key;
}

const ENCRYPTION_ALGORITHM = 'aes-256-gcm';

// ============================================================================
// PII ENCRYPTION/DECRYPTION
// ============================================================================

export function encryptPII(data: string): { encrypted: string; iv: string; authTag: string } {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(
    ENCRYPTION_ALGORITHM,
    Buffer.from(key, 'hex'),
    iv
  );

  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');

  return {
    encrypted,
    iv: iv.toString('hex'),
    authTag,
  };
}

export function decryptPII(encrypted: string, iv: string, authTag: string): string {
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv(
    ENCRYPTION_ALGORITHM,
    Buffer.from(key, 'hex'),
    Buffer.from(iv, 'hex')
  );

  decipher.setAuthTag(Buffer.from(authTag, 'hex'));

  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}

// Hash sensitive data for pseudonymization
export function hashPII(data: string): string {
  return crypto
    .createHmac('sha256', getEncryptionKey())
    .update(data)
    .digest('hex');
}

// ============================================================================
// CONSENT MANAGEMENT
// ============================================================================

export interface ConsentRecord {
  userId: string;
  consentType: ConsentType;
  granted: boolean;
  grantedAt: Date | null;
  revokedAt: Date | null;
  ipAddress: string;
  userAgent: string;
  version: string;
}

export type ConsentType =
  | 'terms_of_service'
  | 'privacy_policy'
  | 'data_processing'
  | 'marketing_emails'
  | 'analytics'
  | 'third_party_sharing'
  | 'assessment_data_usage'
  | 'ai_processing';

export const CONSENT_VERSIONS = {
  terms_of_service: '1.0.0',
  privacy_policy: '1.0.0',
  data_processing: '1.0.0',
  marketing_emails: '1.0.0',
  analytics: '1.0.0',
  third_party_sharing: '1.0.0',
  assessment_data_usage: '1.0.0',
  ai_processing: '1.0.0',
};

export async function recordConsent(
  userId: string,
  consentType: ConsentType,
  granted: boolean,
  ipAddress: string,
  userAgent: string
): Promise<void> {
  const version = CONSENT_VERSIONS[consentType];

  await pool.query(
    `INSERT INTO user_consents (
      user_id, consent_type, granted, granted_at, revoked_at,
      ip_address, user_agent, version
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    ON CONFLICT (user_id, consent_type) DO UPDATE SET
      granted = $3,
      granted_at = CASE WHEN $3 THEN NOW() ELSE user_consents.granted_at END,
      revoked_at = CASE WHEN NOT $3 THEN NOW() ELSE NULL END,
      ip_address = $6,
      user_agent = $7,
      version = $8,
      updated_at = NOW()`,
    [
      userId,
      consentType,
      granted,
      granted ? new Date() : null,
      granted ? null : new Date(),
      ipAddress,
      userAgent,
      version,
    ]
  );

  // Log consent change for audit trail
  await logDataAccess(userId, 'consent_change', {
    consentType,
    granted,
    version,
  });
}

export async function getConsents(userId: string): Promise<ConsentRecord[]> {
  const result = await pool.query(
    `SELECT * FROM user_consents WHERE user_id = $1`,
    [userId]
  );

  return result.rows.map((row) => ({
    userId: row.user_id,
    consentType: row.consent_type,
    granted: row.granted,
    grantedAt: row.granted_at,
    revokedAt: row.revoked_at,
    ipAddress: row.ip_address,
    userAgent: row.user_agent,
    version: row.version,
  }));
}

export async function hasValidConsent(
  userId: string,
  consentType: ConsentType
): Promise<boolean> {
  const result = await pool.query(
    `SELECT granted, version FROM user_consents
     WHERE user_id = $1 AND consent_type = $2`,
    [userId, consentType]
  );

  if (result.rows.length === 0) return false;

  const consent = result.rows[0];
  const currentVersion = CONSENT_VERSIONS[consentType];

  // Check if consent is granted and version is current
  return consent.granted && consent.version === currentVersion;
}

// ============================================================================
// DATA ACCESS LOGGING (AUDIT TRAIL)
// ============================================================================

export interface DataAccessLog {
  userId: string;
  accessType: string;
  accessedBy: string;
  accessedAt: Date;
  ipAddress: string;
  details: Record<string, any>;
}

export async function logDataAccess(
  userId: string,
  accessType: string,
  details: Record<string, any>,
  accessedBy?: string,
  ipAddress?: string
): Promise<void> {
  await pool.query(
    `INSERT INTO data_access_logs (
      user_id, access_type, accessed_by, ip_address, details
    ) VALUES ($1, $2, $3, $4, $5)`,
    [
      userId,
      accessType,
      accessedBy || userId,
      ipAddress || 'system',
      JSON.stringify(details),
    ]
  );
}

export async function getDataAccessLogs(
  userId: string,
  limit: number = 100
): Promise<DataAccessLog[]> {
  const result = await pool.query(
    `SELECT * FROM data_access_logs
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT $2`,
    [userId, limit]
  );

  return result.rows.map((row) => ({
    userId: row.user_id,
    accessType: row.access_type,
    accessedBy: row.accessed_by,
    accessedAt: row.created_at,
    ipAddress: row.ip_address,
    details: row.details,
  }));
}

// ============================================================================
// DATA EXPORT (GDPR Article 20 - Right to Data Portability)
// ============================================================================

export interface UserDataExport {
  exportDate: string;
  user: {
    id: string;
    email: string;
    name: string;
    accountType: string;
    createdAt: string;
  };
  profiles: any[];
  assessments: any[];
  subscriptions: any[];
  consents: any[];
  activityLogs: any[];
}

export async function exportUserData(userId: string): Promise<UserDataExport> {
  // Log data export request
  await logDataAccess(userId, 'data_export', { requestType: 'full_export' });

  // Get user data
  const userResult = await pool.query(
    `SELECT id, email, name, account_type, created_at FROM users WHERE id = $1`,
    [userId]
  );

  if (userResult.rows.length === 0) {
    throw new Error('User not found');
  }

  const user = userResult.rows[0];

  // Get profiles
  const profilesResult = await pool.query(
    `SELECT * FROM student_profiles WHERE user_id = $1`,
    [userId]
  );

  // Get assessment results
  const assessmentsResult = await pool.query(
    `SELECT * FROM assessment_results WHERE user_id = $1`,
    [userId]
  );

  // Get subscriptions
  const subscriptionsResult = await pool.query(
    `SELECT * FROM subscriptions WHERE user_id = $1`,
    [userId]
  );

  // Get consents
  const consentsResult = await pool.query(
    `SELECT * FROM user_consents WHERE user_id = $1`,
    [userId]
  );

  // Get recent activity logs
  const activityResult = await pool.query(
    `SELECT * FROM data_access_logs WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1000`,
    [userId]
  );

  return {
    exportDate: new Date().toISOString(),
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      accountType: user.account_type,
      createdAt: user.created_at,
    },
    profiles: profilesResult.rows,
    assessments: assessmentsResult.rows,
    subscriptions: subscriptionsResult.rows,
    consents: consentsResult.rows,
    activityLogs: activityResult.rows,
  };
}

// ============================================================================
// DATA DELETION (GDPR Article 17 - Right to Erasure)
// ============================================================================

export interface DeletionResult {
  success: boolean;
  deletedRecords: {
    profiles: number;
    assessments: number;
    chatMessages: number;
    consents: number;
    accessLogs: number;
  };
  anonymizedRecords: {
    subscriptions: number;
    referrals: number;
  };
  retainedForLegal: string[];
}

export async function deleteUserData(
  userId: string,
  password: string,
  reason?: string
): Promise<DeletionResult> {
  // Log deletion request
  await logDataAccess(userId, 'deletion_request', { reason });

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Delete profile revisions first (FK references student_profiles)
    await client.query(
      `DELETE FROM profile_revisions WHERE student_id IN (
        SELECT id FROM student_profiles WHERE user_id = $1
      )`,
      [userId]
    );

    // Delete student profiles
    const profilesDeleted = await client.query(
      `DELETE FROM student_profiles WHERE user_id = $1`,
      [userId]
    );

    // Delete assessment results
    const assessmentsDeleted = await client.query(
      `DELETE FROM assessment_results WHERE user_id = $1`,
      [userId]
    );

    // Delete chat messages and sessions
    const chatDeleted = await client.query(
      `DELETE FROM chat_messages WHERE session_id IN (
        SELECT id FROM chat_sessions WHERE user_id = $1
      )`,
      [userId]
    );

    await client.query(
      `DELETE FROM chat_sessions WHERE user_id = $1`,
      [userId]
    );

    // Delete consents (but keep audit record)
    const consentsDeleted = await client.query(
      `DELETE FROM user_consents WHERE user_id = $1`,
      [userId]
    );

    // Anonymize subscriptions (keep for financial records)
    const subscriptionsAnonymized = await client.query(
      `UPDATE subscriptions SET
        user_id = NULL,
        anonymized_at = NOW(),
        anonymized_user_hash = $2
      WHERE user_id = $1`,
      [userId, hashPII(userId)]
    );

    // Anonymize referrals
    const referralsAnonymized = await client.query(
      `UPDATE referrals SET
        referrer_id = CASE WHEN referrer_id = $1 THEN NULL ELSE referrer_id END,
        referred_user_id = CASE WHEN referred_user_id = $1 THEN NULL ELSE referred_user_id END,
        anonymized_at = NOW()
      WHERE referrer_id = $1 OR referred_user_id = $1`,
      [userId]
    );

    // Delete user referral profile
    await client.query(
      `DELETE FROM user_referrals WHERE user_id = $1`,
      [userId]
    );

    // Delete user settings
    await client.query(
      `DELETE FROM user_settings WHERE user_id = $1`,
      [userId]
    );

    // Keep access logs for audit but anonymize
    const logsAnonymized = await client.query(
      `UPDATE data_access_logs SET
        user_id = $2,
        ip_address = 'anonymized',
        details = jsonb_set(details, '{anonymized}', 'true')
      WHERE user_id = $1`,
      [userId, hashPII(userId)]
    );

    // Finally, delete the user account
    await client.query(
      `DELETE FROM users WHERE id = $1`,
      [userId]
    );

    await client.query('COMMIT');

    return {
      success: true,
      deletedRecords: {
        profiles: profilesDeleted.rowCount || 0,
        assessments: assessmentsDeleted.rowCount || 0,
        chatMessages: chatDeleted.rowCount || 0,
        consents: consentsDeleted.rowCount || 0,
        accessLogs: logsAnonymized.rowCount || 0,
      },
      anonymizedRecords: {
        subscriptions: subscriptionsAnonymized.rowCount || 0,
        referrals: referralsAnonymized.rowCount || 0,
      },
      retainedForLegal: [
        'Anonymized subscription records (7 years - financial regulations)',
        'Anonymized audit logs (security compliance)',
      ],
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

// ============================================================================
// DATA RETENTION POLICIES
// ============================================================================

export const DATA_RETENTION_POLICIES = {
  // User data
  user_accounts: {
    activeRetention: 'indefinite',
    inactiveRetention: '3 years',
    afterDeletion: 'immediate',
  },

  // Student profiles
  student_profiles: {
    activeRetention: 'indefinite',
    inactiveRetention: '3 years',
    afterDeletion: 'immediate',
  },

  // Assessment results
  assessment_results: {
    activeRetention: 'indefinite',
    inactiveRetention: '3 years',
    afterDeletion: 'immediate',
  },

  // Chat/AI conversations
  chat_messages: {
    activeRetention: '1 year',
    inactiveRetention: '90 days',
    afterDeletion: 'immediate',
  },

  // Subscription/financial records
  subscriptions: {
    activeRetention: 'indefinite',
    inactiveRetention: '7 years', // Tax/financial compliance
    afterDeletion: 'anonymized - 7 years',
  },

  // Audit logs
  data_access_logs: {
    activeRetention: '2 years',
    inactiveRetention: '2 years',
    afterDeletion: 'anonymized - 2 years',
  },

  // Consent records
  user_consents: {
    activeRetention: 'indefinite',
    inactiveRetention: '5 years', // Legal compliance
    afterDeletion: 'anonymized - 5 years',
  },
};

// ============================================================================
// AUTOMATED DATA CLEANUP
// ============================================================================

export async function runDataRetentionCleanup(): Promise<{
  deletedChatMessages: number;
  deletedInactiveUsers: number;
  anonymizedLogs: number;
}> {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Delete old chat messages (older than 1 year)
    const chatDeleted = await client.query(
      `DELETE FROM chat_messages
       WHERE created_at < NOW() - INTERVAL '1 year'`
    );

    // Delete old chat sessions without messages
    await client.query(
      `DELETE FROM chat_sessions
       WHERE id NOT IN (SELECT DISTINCT session_id FROM chat_messages)
       AND created_at < NOW() - INTERVAL '1 year'`
    );

    // Mark inactive users (no login in 3 years)
    await client.query(
      `UPDATE users SET
        status = 'inactive',
        marked_inactive_at = NOW()
       WHERE last_login_at < NOW() - INTERVAL '3 years'
       AND status = 'active'`
    );

    // Anonymize old access logs (older than 2 years)
    const logsAnonymized = await client.query(
      `UPDATE data_access_logs SET
        ip_address = 'anonymized',
        details = jsonb_set(details, '{retention_anonymized}', 'true')
       WHERE created_at < NOW() - INTERVAL '2 years'
       AND ip_address != 'anonymized'`
    );

    await client.query('COMMIT');

    return {
      deletedChatMessages: chatDeleted.rowCount || 0,
      deletedInactiveUsers: 0, // Users are marked inactive, not deleted
      anonymizedLogs: logsAnonymized.rowCount || 0,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

// ============================================================================
// PII FIELDS DEFINITION
// ============================================================================

export const PII_FIELDS = {
  users: ['email', 'name', 'phone'],
  student_profiles: ['student_name', 'school', 'date_of_birth', 'parent_email'],
  subscriptions: ['billing_email', 'billing_name', 'billing_address'],
  referrals: [],
  data_access_logs: ['ip_address'],
};

export default {
  encryptPII,
  decryptPII,
  hashPII,
  recordConsent,
  getConsents,
  hasValidConsent,
  logDataAccess,
  getDataAccessLogs,
  exportUserData,
  deleteUserData,
  runDataRetentionCleanup,
  DATA_RETENTION_POLICIES,
  PII_FIELDS,
  CONSENT_VERSIONS,
};
