/**
 * Auth helpers for Nexpert Worker: JWT verify and user from D1.
 */
import { SignJWT, jwtVerify } from "jose";
import type { Context } from "hono";
import { getCookie } from "hono/cookie";
import type { Bindings } from "../types.js";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  accountType: string;
  subscriptionTier: string;
}

const ALG = "HS256";
const ISSUER = "nexpert-api";
const AUDIENCE = "nexpert-frontend";

export async function verifyToken(
  token: string,
  secret: string
): Promise<{ userId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    const userId = payload.userId as string;
    return userId ? { userId } : null;
  } catch {
    return null;
  }
}

export async function signToken(
  userId: string,
  secret: string,
  expiresIn: string = "7d"
): Promise<string> {
  const sec = expiresIn === "14d" ? 14 * 24 * 60 * 60 : 7 * 24 * 60 * 60;
  const jwt = await new SignJWT({ userId })
    .setProtectedHeader({ alg: ALG, typ: "JWT" })
    .setIssuedAt()
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setJti(crypto.randomUUID())
    .setExpirationTime(Math.floor(Date.now() / 1000) + sec)
    .sign(new TextEncoder().encode(secret));
  return jwt;
}

export function getTokenFromRequest<E extends { Bindings: Bindings }>(c: Context<E>): string | null {
  const authHeader = c.req.header("Authorization");
  const bearer = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (bearer) return bearer;
  return getCookie(c, "token") ?? null;
}

export async function getUserFromD1(
  db: D1Database,
  userId: string
): Promise<AuthUser | null> {
  const stmt = db.prepare(
    `SELECT u.id, u.email, u.name, u.account_type,
            COALESCE(s.tier, 'free') as subscription_tier
     FROM users u
     LEFT JOIN subscriptions s ON u.id = s.user_id AND s.status = 'active'
     WHERE u.id = ?1 AND u.is_active = 1`
  );
  const row = await stmt.bind(userId).first<{
    id: string;
    email: string;
    name: string;
    account_type: string;
    subscription_tier: string;
  }>();
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    accountType: row.account_type,
    subscriptionTier: row.subscription_tier ?? "free",
  };
}
