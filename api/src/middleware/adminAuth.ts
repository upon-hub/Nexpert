/**
 * Authorization for /api/admin.
 *
 * Two gates, both mandatory:
 *   1. Role — read from users.role in the database on every request, so a
 *      revoked admin loses access immediately rather than at token expiry.
 *   2. Second factor — an admin session must have been established by passing
 *      TOTP. Enrolment is therefore effectively mandatory for admins in
 *      production; the gate can be relaxed locally with REQUIRE_ADMIN_MFA=false.
 *
 * ADMIN_EMAILS is no longer an authorization source. It only bootstraps the
 * first admin role during migration, so access cannot be granted by editing an
 * env var on a running box without leaving a trace in the users table.
 */
import type { Response, NextFunction } from 'express';
import type { AuthRequest } from './auth.js';
import type { UserRole } from '../db/queries.js';
import { recordAudit } from '../services/auditService.js';

const ROLE_RANK: Record<UserRole, number> = {
  user: 0,
  support: 1,
  admin: 2,
  superadmin: 3,
};

export function hasRole(role: UserRole | undefined, minimum: UserRole): boolean {
  if (!role) return false;
  return ROLE_RANK[role] >= ROLE_RANK[minimum];
}

/** MFA is enforced everywhere except when explicitly disabled for local dev. */
export function adminMfaEnforced(): boolean {
  const raw = process.env.REQUIRE_ADMIN_MFA;
  if (raw === 'false') return process.env.NODE_ENV !== 'production';
  if (raw === 'true') return true;
  return process.env.NODE_ENV === 'production';
}

export function requireRole(minimum: UserRole) {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!hasRole(req.user.role, minimum)) {
      await recordAudit({
        actorUserId: req.user.id,
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'admin.access_denied',
        targetType: 'route',
        targetId: `${req.method} ${req.baseUrl}${req.path}`,
        outcome: 'denied',
        metadata: { requiredRole: minimum, actualRole: req.user.role },
        req,
      });
      return res.status(403).json({ error: 'Admin access required', requiredRole: minimum });
    }

    if (adminMfaEnforced()) {
      if (!req.user.mfaEnabled) {
        return res.status(403).json({
          error: 'Two-factor authentication must be enabled on admin accounts.',
          code: 'mfa_enrollment_required',
        });
      }
      if (!req.user.mfaVerified) {
        return res.status(403).json({
          error: 'This session was not verified with a second factor. Sign in again.',
          code: 'mfa_required',
        });
      }
    }

    next();
  };
}

/** Read-only admin surfaces (usage dashboards, masked user lists). */
export const requireSupport = requireRole('support');

/** Anything that mutates users, billing, email or AI configuration. */
export const requireAdmin = requireRole('admin');

/** Role changes and destructive actions. */
export const requireSuperAdmin = requireRole('superadmin');

/** Convenience wrapper so routes don't repeat the actor fields on every call. */
export function auditAs(req: AuthRequest) {
  return (entry: Omit<Parameters<typeof recordAudit>[0], 'actorUserId' | 'actorEmail' | 'actorRole' | 'req'>) =>
    recordAudit({
      ...entry,
      actorUserId: req.user?.id,
      actorEmail: req.user?.email,
      actorRole: req.user?.role,
      req,
    });
}
