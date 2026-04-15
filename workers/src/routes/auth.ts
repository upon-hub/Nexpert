/**
 * Auth routes: register, login. Uses D1 + bcryptjs + jose JWT.
 */
import { Hono } from "hono";
import bcrypt from "bcryptjs";
import { z } from "zod";
import type { Bindings } from "../types.js";
import { signToken, getTokenFromRequest, verifyToken, getUserFromD1 } from "../lib/auth.js";
import { randomId, generateSecureToken, generateReferralCode } from "../lib/utils.js";
import { checkAuthRateLimit, getClientIp } from "../lib/rateLimit.js";

type Env = { Bindings: Bindings };

const registerSchema = z.object({
  email: z.string().email(),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/, "Password must contain uppercase")
    .regex(/[a-z]/, "Password must contain lowercase")
    .regex(/[0-9]/, "Password must contain number"),
  name: z.string().min(2),
  accountType: z.enum(["parent", "student"]).optional().default("student"),
  referralCode: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
  rememberMe: z.boolean().optional().default(false),
});

export const authRouter = new Hono<Env>().post("/register", async (c) => {
  const { allowed } = await checkAuthRateLimit(c.env.CACHE, getClientIp(c));
  if (!allowed) {
    return c.json({ error: "Too many attempts. Please try again later." }, 429);
  }
  const db = c.env.DB;
  const secret = c.env.JWT_SECRET;
  if (!db || !secret) {
    return c.json({ error: "Server not configured" }, 503);
  }
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON" }, 400);
  }
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Validation failed", details: parsed.error.flatten() }, 400);
  }
  const data = parsed.data;
  const email = data.email.toLowerCase();

  const existing = await db.prepare("SELECT id FROM users WHERE email = ?1").bind(email).first();
  if (existing) {
    return c.json({ error: "Unable to complete registration. Please try again or sign in." }, 409);
  }

  const passwordHash = await bcrypt.hash(data.password, 12);
  const id = randomId();
  const verificationToken = generateSecureToken();
  const referralCode = generateReferralCode(data.name);

  await db.batch([
    db.prepare(
      `INSERT INTO users (id, email, password_hash, name, account_type, email_verification_token)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
    ).bind(id, email, passwordHash, data.name, data.accountType, verificationToken),
    db.prepare("INSERT INTO user_settings (id, user_id) VALUES (?1, ?2)").bind(randomId(), id),
    db.prepare("INSERT INTO user_referrals (id, user_id, referral_code) VALUES (?1, ?2, ?3)").bind(
      randomId(),
      id,
      referralCode
    ),
  ]);

  const expiresIn = "7d";
  const token = await signToken(id, secret, expiresIn);
  const maxAge = 7 * 24 * 60 * 60;
  c.header(
    "Set-Cookie",
    `token=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`
  );

  return c.json(
    {
      user: { id, email, name: data.name, accountType: data.accountType },
      token,
      referralCode,
    },
    201
  );
}).post("/login", async (c) => {
  const { allowed } = await checkAuthRateLimit(c.env.CACHE, getClientIp(c));
  if (!allowed) {
    return c.json({ error: "Too many attempts. Please try again later." }, 429);
  }
  const db = c.env.DB;
  const secret = c.env.JWT_SECRET;
  if (!db || !secret) {
    return c.json({ error: "Server not configured" }, 503);
  }
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON" }, 400);
  }
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Validation failed" }, 400);
  }
  const { email, password, rememberMe } = parsed.data;
  const emailLower = email.toLowerCase();

  const row = await db
    .prepare(
      `SELECT u.id, u.password_hash, u.is_active, u.email, u.name, u.account_type,
              s.tier as subscription_tier
       FROM users u
       LEFT JOIN subscriptions s ON s.user_id = u.id AND s.status = 'active'
       WHERE u.email = ?1 LIMIT 1`
    )
    .bind(emailLower)
    .first<{
      id: string;
      password_hash: string;
      is_active: number;
      email: string;
      name: string;
      account_type: string;
      subscription_tier: string | null;
    }>();

  if (!row) {
    return c.json({ error: "Invalid email or password" }, 401);
  }
  if (!row.is_active) {
    return c.json({ error: "Account is deactivated" }, 403);
  }
  const valid = await bcrypt.compare(password, row.password_hash);
  if (!valid) {
    return c.json({ error: "Invalid email or password" }, 401);
  }

  await db.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?1").bind(row.id).run();

  const expiresIn = rememberMe ? "14d" : "7d";
  const token = await signToken(row.id, secret, expiresIn);
  const maxAge = rememberMe ? 14 * 24 * 60 * 60 : 7 * 24 * 60 * 60;
  c.header(
    "Set-Cookie",
    `token=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`
  );

  return c.json({
    user: {
      id: row.id,
      email: row.email,
      name: row.name,
      accountType: row.account_type,
      subscriptionTier: row.subscription_tier ?? "free",
    },
    token,
  });
});
