/**
 * Admin audit trail.
 *
 * Every state change made through /api/admin — and every deliberate unmasking
 * of PII — lands here. Writes never throw into the request path: losing an
 * audit row must not turn a successful admin action into a 500, but it is
 * logged loudly so the gap is visible in ops logs.
 */
import type { Request } from 'express';
import { query } from '../config/database.js';
import { maskEmail, redactForLog } from '../lib/pii.js';

export type AuditOutcome = 'success' | 'failure' | 'denied';

export interface AuditEntry {
  actorUserId?: string | null;
  actorEmail?: string | null;
  actorRole?: string | null;
  action: string;
  targetType?: string | null;
  targetId?: string | null;
  /** Raw label (e.g. an email) — masked before it is stored. */
  targetLabel?: string | null;
  outcome?: AuditOutcome;
  metadata?: Record<string, unknown>;
  req?: Request;
}

function clientIp(req?: Request): string | null {
  if (!req) return null;
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim().slice(0, 45);
  }
  return (req.ip || null)?.slice(0, 45) ?? null;
}

export async function recordAudit(entry: AuditEntry): Promise<void> {
  try {
    await query(
      `INSERT INTO admin_audit_log
         (actor_user_id, actor_email, actor_role, action, target_type, target_id,
          target_label, outcome, ip_address, user_agent, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        entry.actorUserId ?? null,
        entry.actorEmail ?? null,
        entry.actorRole ?? null,
        entry.action,
        entry.targetType ?? null,
        entry.targetId ?? null,
        entry.targetLabel ? maskEmail(entry.targetLabel) || entry.targetLabel : null,
        entry.outcome ?? 'success',
        clientIp(entry.req),
        entry.req?.headers['user-agent']?.slice(0, 500) ?? null,
        entry.metadata ? JSON.stringify(redactForLog(entry.metadata)) : null,
      ],
    );
  } catch (err) {
    console.error(`Failed to write audit entry for action "${entry.action}":`, err);
  }
}

export interface AuditQueryOptions {
  action?: string;
  actorUserId?: string;
  targetId?: string;
  from?: string;
  to?: string;
  limit: number;
  offset: number;
}

export async function listAudit(opts: AuditQueryOptions) {
  const conditions: string[] = [];
  const values: unknown[] = [];

  if (opts.action) {
    values.push(opts.action);
    conditions.push(`action = $${values.length}`);
  }
  if (opts.actorUserId) {
    values.push(opts.actorUserId);
    conditions.push(`actor_user_id = $${values.length}`);
  }
  if (opts.targetId) {
    values.push(opts.targetId);
    conditions.push(`target_id = $${values.length}`);
  }
  if (opts.from) {
    values.push(opts.from);
    conditions.push(`created_at >= $${values.length}`);
  }
  if (opts.to) {
    values.push(opts.to);
    conditions.push(`created_at <= $${values.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const countResult = await query(`SELECT COUNT(*)::int AS total FROM admin_audit_log ${where}`, values);

  values.push(opts.limit, opts.offset);
  const rows = await query(
    `SELECT id, actor_user_id, actor_email, actor_role, action, target_type, target_id,
            target_label, outcome, ip_address, metadata, created_at
       FROM admin_audit_log
       ${where}
      ORDER BY created_at DESC
      LIMIT $${values.length - 1} OFFSET $${values.length}`,
    values,
  );

  return {
    total: countResult.rows[0]?.total ?? 0,
    entries: rows.rows.map((row) => ({
      ...row,
      actor_email: maskEmail(row.actor_email),
    })),
  };
}
