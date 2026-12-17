/**
 * In-memory rate limiter — keyed by IP.
 * Resets automatically after the window expires.
 * (For multi-instance deployments, replace with Redis.)
 */

const WINDOW_MS  = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;

interface Bucket {
  count: number;
  resetAt: number;
}

const store = new Map<string, Bucket>();

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  let bucket = store.get(ip);

  if (!bucket || now > bucket.resetAt) {
    bucket = { count: 0, resetAt: now + WINDOW_MS };
    store.set(ip, bucket);
  }

  bucket.count += 1;

  const allowed   = bucket.count <= MAX_ATTEMPTS;
  const remaining = Math.max(0, MAX_ATTEMPTS - bucket.count);

  return { allowed, remaining, resetAt: bucket.resetAt };
}

/** Reset counter for an IP (e.g. after successful login) */
export function resetRateLimit(ip: string): void {
  store.delete(ip);
}
