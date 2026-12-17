/**
 * lib/anti-bot.ts
 * Multi-layer Anti-Bot protection:
 *  1. IP-based rate limiting per endpoint
 *  2. User-Agent blacklist (known bots / scripts)
 *  3. Request fingerprinting (missing headers, suspicious patterns)
 */

/* ─── Rate-limit store ─── */
interface Bucket { count: number; resetAt: number; blocked: boolean }
const store = new Map<string, Bucket>();

// Cleanup stale buckets every 10 min
setInterval(() => {
  const now = Date.now();
  for (const [key, b] of store.entries()) {
    if (now > b.resetAt) store.delete(key);
  }
}, 10 * 60 * 1000);

export interface RateLimitConfig {
  windowMs:    number;  // window in ms
  maxRequests: number;  // max requests per window
  blockMs:     number;  // how long to block after limit hit
}

export const PRESETS = {
  /** Public order form — generous limit */
  order:    { windowMs: 60_000,       maxRequests: 10,  blockMs: 5  * 60_000 } as RateLimitConfig,
  /** OTP generation — tight */
  otp:      { windowMs: 60_000,       maxRequests: 3,   blockMs: 15 * 60_000 } as RateLimitConfig,
  /** OTP verify — prevent brute-force */
  otpVerify:{ windowMs: 10 * 60_000,  maxRequests: 10,  blockMs: 30 * 60_000 } as RateLimitConfig,
  /** Checkout — moderate */
  checkout: { windowMs: 60_000,       maxRequests: 5,   blockMs: 10 * 60_000 } as RateLimitConfig,
  /** Admin login — strict */
  login:    { windowMs: 15 * 60_000,  maxRequests: 5,   blockMs: 15 * 60_000 } as RateLimitConfig,
  /** Track order — lenient */
  track:    { windowMs: 60_000,       maxRequests: 30,  blockMs: 2  * 60_000 } as RateLimitConfig,
};

export function rateLimit(
  ip: string,
  key: string,
  cfg: RateLimitConfig,
): { allowed: boolean; remaining: number; retryAfter: number } {
  const storeKey = `${key}:${ip}`;
  const now = Date.now();
  let bucket = store.get(storeKey);

  if (!bucket || (now > bucket.resetAt && !bucket.blocked)) {
    bucket = { count: 0, resetAt: now + cfg.windowMs, blocked: false };
    store.set(storeKey, bucket);
  }

  // Still in block period
  if (bucket.blocked && now < bucket.resetAt) {
    return { allowed: false, remaining: 0, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }

  // Block expired — reset
  if (bucket.blocked && now >= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + cfg.windowMs, blocked: false };
    store.set(storeKey, bucket);
  }

  bucket.count += 1;

  if (bucket.count > cfg.maxRequests) {
    bucket.blocked = true;
    bucket.resetAt = now + cfg.blockMs;
    store.set(storeKey, bucket);
    return { allowed: false, remaining: 0, retryAfter: Math.ceil(cfg.blockMs / 1000) };
  }

  return {
    allowed: true,
    remaining: Math.max(0, cfg.maxRequests - bucket.count),
    retryAfter: 0,
  };
}

/* ─── Blocked User-Agents ─── */
const BOT_UA_PATTERNS = [
  /curl\//i, /wget\//i, /python-requests/i, /axios\/\d/i,
  /go-http-client/i, /java\//i, /okhttp/i, /scrapy/i,
  /bot\b/i, /crawler/i, /spider/i, /headless/i,
  /phantomjs/i, /selenium/i, /webdriver/i, /puppeteer/i,
  /playwright/i, /cypress/i, /nightmare/i,
  /^$/,   // empty UA
];

export function isBotUA(userAgent: string | null): boolean {
  if (!userAgent) return true;
  return BOT_UA_PATTERNS.some(p => p.test(userAgent));
}

/* ─── Request fingerprint check ─── */
export function isSuspiciousRequest(headers: Headers): boolean {
  const ua      = headers.get('user-agent');
  const accept  = headers.get('accept');
  const lang    = headers.get('accept-language');

  // Real browsers always send these
  if (!ua || !accept || !lang) return true;

  // Missing sec-fetch headers (present in all modern browsers for same-origin POSTs)
  const secFetch = headers.get('sec-fetch-site');
  if (secFetch && secFetch === 'none' && !headers.get('sec-fetch-mode')) return true;

  return false;
}

/** Extract client IP from request headers */
export function getClientIP(headers: Headers): string {
  return (
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headers.get('x-real-ip') ||
    '0.0.0.0'
  );
}
