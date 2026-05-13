import {
  CIRCUIT_BREAKER_FAILURE_THRESHOLD,
  CIRCUIT_BREAKER_OPEN_MS,
} from '../../config/constants.js';
import { connectRedis, redis } from '../../config/redis.js';
import type { EduProviderName } from './types.js';

/**
 * Per-provider circuit breaker, Redis-backed so multi-instance deployments
 * share state and a restart doesn't reset the failure window.
 *
 * Keys:
 *   ai:cb:fail:<provider>  -> rolling failure count (TTL = open window)
 *   ai:cb:open:<provider>  -> presence indicates "open"; TTL = open window
 *
 * Falls back to the in-memory map if Redis is unavailable, so a Redis outage
 * doesn't take the AI path down with it (we just lose multi-instance sharing
 * for the duration).
 */

const failKey = (p: EduProviderName) => `ai:cb:fail:${p}`;
const openKey = (p: EduProviderName) => `ai:cb:open:${p}`;
const OPEN_TTL_SECONDS = Math.ceil(CIRCUIT_BREAKER_OPEN_MS / 1000);

interface MemoryState {
  failureCount: number;
  openedUntil?: number;
}

const memoryFallback: Record<EduProviderName, MemoryState> = {
  gemini: { failureCount: 0 },
  openai: { failureCount: 0 },
  azure_openai: { failureCount: 0 },
  claude: { failureCount: 0 },
};

async function withRedis<T>(action: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    if (!redis.isOpen) {
      await connectRedis();
    }
    return await action();
  } catch (err) {
    console.warn('Circuit breaker: Redis unavailable, using in-memory fallback:', (err as Error).message);
    return fallback();
  }
}

export async function isCircuitOpen(provider: EduProviderName): Promise<boolean> {
  return withRedis(
    async () => {
      const open = await redis.get(openKey(provider));
      return open !== null;
    },
    () => {
      const s = memoryFallback[provider];
      if (!s.openedUntil) return false;
      if (Date.now() > s.openedUntil) {
        s.openedUntil = undefined;
        s.failureCount = 0;
        return false;
      }
      return true;
    },
  );
}

export async function recordFailure(provider: EduProviderName): Promise<void> {
  await withRedis(
    async () => {
      const count = await redis.incr(failKey(provider));
      if (count === 1) {
        await redis.expire(failKey(provider), OPEN_TTL_SECONDS);
      }
      if (count >= CIRCUIT_BREAKER_FAILURE_THRESHOLD) {
        await redis.set(openKey(provider), '1', { EX: OPEN_TTL_SECONDS });
      }
    },
    () => {
      const s = memoryFallback[provider];
      s.failureCount += 1;
      if (s.failureCount >= CIRCUIT_BREAKER_FAILURE_THRESHOLD && !s.openedUntil) {
        s.openedUntil = Date.now() + CIRCUIT_BREAKER_OPEN_MS;
      }
    },
  );
}

export async function recordSuccess(provider: EduProviderName): Promise<void> {
  await withRedis(
    async () => {
      await redis.del([failKey(provider), openKey(provider)]);
    },
    () => {
      const s = memoryFallback[provider];
      s.failureCount = 0;
      s.openedUntil = undefined;
    },
  );
}
