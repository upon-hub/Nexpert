import { createClient } from 'redis';
import dotenv from 'dotenv';

dotenv.config();

// In production, refuse to fall back to localhost — a missing REDIS_URL there
// silently disables rate limiting (and any other Redis-backed protection).
if (process.env.NODE_ENV === 'production' && !process.env.REDIS_URL) {
  throw new Error('REDIS_URL must be set in production. Refusing to start without a real Redis instance.');
}

const redisDisabled = process.env.NODE_ENV !== 'production' && process.env.REDIS_URL_DISABLED === 'true';

export const redis = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  socket: {
    reconnectStrategy: process.env.NODE_ENV === 'production' ? undefined : false,
  },
});

redis.on('error', (err) => {
  console.error('Redis Client Error:', err);
});

redis.on('connect', () => {
  console.log('Connected to Redis');
});

// Connect to Redis
export async function connectRedis() {
  if (redisDisabled) return;
  if (!redis.isOpen) {
    await redis.connect();
  }
}

// Session helpers
export async function setSession(sessionId: string, data: object, ttlSeconds: number = 60 * 60 * 24 * 7) {
  await redis.setEx(`session:${sessionId}`, ttlSeconds, JSON.stringify(data));
}

export async function getSession(sessionId: string): Promise<object | null> {
  const data = await redis.get(`session:${sessionId}`);
  return data ? JSON.parse(data) : null;
}

export async function deleteSession(sessionId: string) {
  await redis.del(`session:${sessionId}`);
}

// Rate limiting helpers
export async function incrementRateLimit(key: string, windowSeconds: number): Promise<number> {
  if (redisDisabled || (process.env.NODE_ENV !== 'production' && !redis.isReady)) {
    return 1;
  }
  if (!redis.isOpen) {
    await redis.connect();
  }
  const count = await redis.incr(`ratelimit:${key}`);
  if (count === 1 && windowSeconds > 0) {
    await redis.expire(`ratelimit:${key}`, windowSeconds);
  }
  return count;
}

export async function getRateLimit(key: string): Promise<number> {
  const count = await redis.get(`ratelimit:${key}`);
  return count ? parseInt(count, 10) : 0;
}

// Referral tracking helpers
export async function trackReferralClick(referralCode: string, ip: string) {
  const key = `referral:click:${referralCode}:${ip}`;
  const exists = await redis.exists(key);
  if (!exists) {
    await redis.setEx(key, 60 * 60 * 24, '1'); // 24 hour dedup
    await redis.incr(`referral:clicks:${referralCode}`);
    return true;
  }
  return false;
}

export async function getReferralClicks(referralCode: string): Promise<number> {
  const count = await redis.get(`referral:clicks:${referralCode}`);
  return count ? parseInt(count, 10) : 0;
}
