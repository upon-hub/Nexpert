import type { QueryResult } from 'pg';
import { query } from '../config/database.js';
import type { FieldMap } from './fieldMaps.js';

/**
 * Shared, cross-route DB queries. Keeping these in one place prevents the same
 * SQL from drifting between callers (e.g. auth middleware and /login both
 * needing user + active subscription).
 */

export type UserRole = 'user' | 'support' | 'admin' | 'superadmin';

export interface UserWithSubscriptionRow {
  id: string;
  email: string;
  name: string;
  account_type: 'parent' | 'student';
  subscription_tier: 'free' | 'premium' | 'family';
  role: UserRole;
  token_version: number;
  mfa_enabled: boolean;
  is_active?: boolean;
  password_hash?: string;
  email_verified?: boolean;
}

/**
 * Fetch a user joined with their active subscription tier (defaulting to 'free'
 * when no active subscription exists). Used by auth middleware and login.
 *
 * `extraSelect` lets callers pull additional columns without changing the join.
 */
export async function getUserWithSubscription(
  userId: string,
  opts: { extraSelect?: string; activeOnly?: boolean } = {},
): Promise<UserWithSubscriptionRow | null> {
  const extra = opts.extraSelect ? `, ${opts.extraSelect}` : '';
  const activeFilter = opts.activeOnly ? 'AND u.is_active = true' : '';
  const result = await query(
    `SELECT u.id, u.email, u.name, u.account_type,
            u.is_active, u.password_hash, u.email_verified,
            u.role, u.token_version, u.mfa_enabled,
            COALESCE(s.tier, 'free') as subscription_tier${extra}
     FROM users u
     LEFT JOIN subscriptions s ON u.id = s.user_id AND s.status = 'active'
     WHERE u.id = $1 ${activeFilter}`,
    [userId],
  );
  return result.rows[0] ?? null;
}

export async function getUserWithSubscriptionByEmail(
  email: string,
): Promise<UserWithSubscriptionRow | null> {
  const result = await query(
    `SELECT u.id, u.email, u.name, u.account_type,
            u.is_active, u.password_hash, u.email_verified,
            u.role, u.token_version, u.mfa_enabled,
            COALESCE(s.tier, 'free') as subscription_tier
     FROM users u
     LEFT JOIN subscriptions s ON u.id = s.user_id AND s.status = 'active'
     WHERE u.email = $1`,
    [email.toLowerCase()],
  );
  return result.rows[0] ?? null;
}

export interface DynamicUpdateOptions {
  table: string;
  fields: Record<string, unknown>;
  fieldMap: FieldMap;
  /** Field names (camelCase keys, before mapping) whose value should be JSON.stringify'd. */
  jsonFields?: Set<string>;
  /**
   * Where clause WITHOUT the WHERE keyword. Use literal `?` for each parameter;
   * they will be rewritten to Postgres `$N` placeholders and bound to whereValues
   * in order. Example: `id = ? AND tenant_id = ?`.
   */
  whereSql: string;
  whereValues: unknown[];
  /** Append `updated_at = NOW()` to the SET list. Defaults to true. */
  setUpdatedAt?: boolean;
  /** Columns to RETURN. Defaults to '*'. Pass null to skip RETURNING. */
  returning?: string | null;
}

/**
 * Build and execute a partial UPDATE from a camelCase payload + field map.
 * Returns `null` when there are no fields to update (callers can decide whether
 * that warrants a 400). On success returns the underlying QueryResult.
 */
export async function applyDynamicUpdate(
  opts: DynamicUpdateOptions,
): Promise<QueryResult | null> {
  const sets: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  for (const [key, value] of Object.entries(opts.fields)) {
    if (value === undefined) continue;
    const column = opts.fieldMap[key];
    if (!column) continue;

    sets.push(`${column} = $${paramIndex++}`);
    values.push(opts.jsonFields?.has(key) ? JSON.stringify(value) : value);
  }

  if (sets.length === 0) return null;

  if (opts.setUpdatedAt !== false) {
    sets.push('updated_at = NOW()');
  }

  // Rewrite each literal `?` in whereSql to a sequential `$N` placeholder.
  const expectedPlaceholders = (opts.whereSql.match(/\?/g) ?? []).length;
  if (expectedPlaceholders !== opts.whereValues.length) {
    throw new Error(
      `applyDynamicUpdate: whereSql has ${expectedPlaceholders} placeholders but ${opts.whereValues.length} whereValues were provided`,
    );
  }
  let whereWithPlaceholders = opts.whereSql;
  for (let i = 0; i < expectedPlaceholders; i++) {
    whereWithPlaceholders = whereWithPlaceholders.replace('?', `$${paramIndex++}`);
  }
  values.push(...opts.whereValues);

  const returning = opts.returning === null ? '' : ` RETURNING ${opts.returning ?? '*'}`;
  const sql = `UPDATE ${opts.table} SET ${sets.join(', ')} WHERE ${whereWithPlaceholders}${returning}`;

  return query(sql, values);
}
