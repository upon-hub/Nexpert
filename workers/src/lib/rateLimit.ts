/**
 * Simple rate limit for auth routes. Uses KV when CACHE is bound; otherwise no-op.
 */
const AUTH_WINDOW_SEC = 15 * 60;
const AUTH_MAX_PER_IP = 30;

export async function checkAuthRateLimit(
  kv: KVNamespace | undefined,
  key: string
): Promise<{ allowed: boolean }> {
  if (!kv) return { allowed: true };
  const k = `rl:auth:${key}`;
  const raw = await kv.get(k);
  const count = raw ? parseInt(raw, 10) : 0;
  if (count >= AUTH_MAX_PER_IP) return { allowed: false };
  await kv.put(k, String(count + 1), { expirationTtl: AUTH_WINDOW_SEC });
  return { allowed: true };
}

export function getClientIp(c: { req: { header: (n: string) => string | undefined } }): string {
  return c.req.header("CF-Connecting-IP") ?? c.req.header("X-Forwarded-For")?.split(",")[0]?.trim() ?? "unknown";
}
