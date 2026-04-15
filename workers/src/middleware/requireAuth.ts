/**
 * Hono middleware: require valid JWT and set user on context.
 */
import type { Context, Next } from "hono";
import type { Bindings } from "../types.js";
import { getTokenFromRequest, verifyToken, getUserFromD1 } from "../lib/auth.js";

export type AuthVariables = { user: import("../lib/auth.js").AuthUser };

export async function requireAuth(c: Context<{ Bindings: Bindings; Variables: AuthVariables }>, next: Next) {
  const token = getTokenFromRequest(c);
  const secret = c.env.JWT_SECRET;
  if (!secret) {
    return c.json({ error: "Server misconfiguration" }, 500);
  }
  if (!token) {
    return c.json({ error: "Authentication required" }, 401);
  }
  const payload = await verifyToken(token, secret);
  if (!payload) {
    return c.json({ error: "Invalid or expired token" }, 403);
  }
  const db = c.env.DB;
  if (!db) {
    return c.json({ error: "Database not configured" }, 503);
  }
  const user = await getUserFromD1(db, payload.userId);
  if (!user) {
    return c.json({ error: "User not found or inactive" }, 401);
  }
  c.set("user", user);
  await next();
}
