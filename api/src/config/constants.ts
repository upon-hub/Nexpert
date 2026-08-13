/**
 * Centralized constants. Anything that is a "magic number" or hard-coded
 * sentinel string used in more than one place — or that operations might want
 * to tweak without code-spelunking — lives here.
 *
 * Rule of thumb:
 *   - Secrets -> config/secrets.ts (validated env)
 *   - Provider/network configuration that varies by deployment -> env vars
 *     (read inline at the call site, since they're a single source of truth)
 *   - Behavioral knobs / business rules -> here
 */

// ===== JWT / sessions =====
export const JWT_EXPIRY_DEFAULT = '7d';
export const JWT_EXPIRY_REMEMBER_ME = '14d';
export const COOKIE_MAX_AGE_DEFAULT_MS = 7 * 24 * 60 * 60 * 1000;
export const COOKIE_MAX_AGE_REMEMBER_ME_MS = 14 * 24 * 60 * 60 * 1000;

// ===== Multi-factor authentication =====
/** How long the intermediate token from step 1 of login stays usable. */
export const MFA_CHALLENGE_EXPIRY = '5m';
export const MFA_BACKUP_CODE_COUNT = 10;

// ===== Account lockout =====
export const LOGIN_MAX_FAILED_ATTEMPTS = 8;
export const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;

// ===== AI orchestrator =====
export const CIRCUIT_BREAKER_FAILURE_THRESHOLD = 3;
export const CIRCUIT_BREAKER_OPEN_MS = 5 * 60 * 1000;
export const AI_RETRY_BACKOFF_MS = 250;
export const AI_DEFAULT_MAX_TOKENS = 4096;
export const AI_DEFAULT_TEMPERATURE = 0.7;

// ===== AI input filtering =====
export const MAX_AI_MESSAGE_LENGTH = 4000;
export const MAX_AI_HISTORY_MESSAGES = 20;
export const MIN_AI_MESSAGE_LENGTH = 3;
export const MIN_AI_RESPONSE_LENGTH = 10;

// ===== Rate limiting =====
export const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
export const RATE_LIMIT_GENERAL_MAX = 100;
export const RATE_LIMIT_AUTH_MAX = 10;
export const AI_RATE_LIMIT_WINDOW_SECONDS = 24 * 60 * 60;

// ===== Password hashing =====
export const BCRYPT_SALT_ROUNDS = 12;

// ===== Tokens =====
export const PASSWORD_RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
export const DATA_EXPORT_RATE_LIMIT_HOURS = 24;
export const DATA_EXPORT_LINK_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const DELETION_VERIFICATION_TTL_HOURS = 24;
