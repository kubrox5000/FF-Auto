import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

/* ── Config ── */
const JWT_SECRET  = process.env.JWT_SECRET || 'fallback-dev-secret-change-in-production';
const COOKIE_NAME = 'ff_admin_token';
const secret      = new TextEncoder().encode(JWT_SECRET);

/* ── Protected routes ── */
const PROTECTED_PATHS = [
  '/dashboard',
  '/api/orders',
  '/api/settings',
  '/api/admin',
];

/* ── Public paths that never need auth ── */
const PUBLIC_PATHS = [
  '/login',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/health',
  '/api/checkout',
  '/api/notify',
  '/api/otp',
  '/api/email',
  '/api/track',
  '/api/recaptcha',
  '/api/verify-player',
  '/_next',
  '/favicon',
];

/* ── Anti-Bot: rate-limit store (Edge-compatible in-memory) ── */
interface Bucket { count: number; resetAt: number; blocked: boolean }
const rl = new Map<string, Bucket>();

const RL_RULES: Record<string, { max: number; windowMs: number; blockMs: number }> = {
  '/api/auth/login':  { max: 5,  windowMs: 15 * 60_000, blockMs: 15 * 60_000 },
  '/api/otp':         { max: 4,  windowMs: 60_000,       blockMs: 10 * 60_000 },
  '/api/otp/verify':  { max: 10, windowMs: 10 * 60_000,  blockMs: 20 * 60_000 },
  '/api/checkout':    { max: 6,  windowMs: 60_000,       blockMs: 5  * 60_000 },
  '/api/orders':      { max: 8,  windowMs: 60_000,       blockMs: 5  * 60_000 },
  '/api/track':       { max: 30, windowMs: 60_000,       blockMs: 2  * 60_000 },
  '/api/recaptcha':   { max: 10, windowMs: 60_000,       blockMs: 5  * 60_000 },
};

const BOT_UA = [
  /curl\//i, /wget\//i, /python-requests/i, /axios\/\d/i,
  /go-http-client/i, /java\//i, /okhttp/i, /scrapy/i,
  /headless/i, /phantomjs/i, /selenium/i, /webdriver/i,
  /puppeteer/i, /playwright/i,
];

function getIP(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    '0.0.0.0'
  );
}

function checkRL(ip: string, path: string): { allowed: boolean; retryAfter: number } {
  const rule = Object.entries(RL_RULES).find(([p]) => path.startsWith(p));
  if (!rule) return { allowed: true, retryAfter: 0 };

  const [, cfg] = rule;
  const key = `${path}:${ip}`;
  const now = Date.now();
  let b = rl.get(key);

  if (!b || (now > b.resetAt && !b.blocked)) {
    b = { count: 0, resetAt: now + cfg.windowMs, blocked: false };
  }
  if (b.blocked) {
    if (now < b.resetAt) return { allowed: false, retryAfter: Math.ceil((b.resetAt - now) / 1000) };
    b = { count: 0, resetAt: now + cfg.windowMs, blocked: false };
  }

  b.count += 1;
  if (b.count > cfg.max) {
    b.blocked = true;
    b.resetAt = now + cfg.blockMs;
    rl.set(key, b);
    return { allowed: false, retryAfter: Math.ceil(cfg.blockMs / 1000) };
  }
  rl.set(key, b);
  return { allowed: true, retryAfter: 0 };
}

function isBot(ua: string | null): boolean {
  if (!ua || ua.trim() === '') return true;
  return BOT_UA.some(p => p.test(ua));
}

function isProtected(pathname: string): boolean {
  if (PUBLIC_PATHS.some(p => pathname.startsWith(p))) return false;
  return PROTECTED_PATHS.some(p => pathname.startsWith(p));
}

/* ── Security headers ── */
function addSecurityHeaders(res: NextResponse): void {
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.headers.set(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://connect.facebook.net https://www.google.com https://www.gstatic.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob: https: https://www.facebook.com",
      'frame-src https://www.google.com',
      "connect-src 'self' https://api.resend.com https://api.stripe.com https://www.facebook.com https://www.google.com",
      "frame-ancestors 'none'",
    ].join('; '),
  );
}

/* ── Middleware ── */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const ip  = getIP(req);
  const ua  = req.headers.get('user-agent');
  const method = req.method;

  const res = NextResponse.next();
  addSecurityHeaders(res);

  /* ── 1. Bot UA detection on all POST API calls ── */
  if (method === 'POST' && pathname.startsWith('/api/') && isBot(ua)) {
    return NextResponse.json(
      { error: 'Forbidden' },
      { status: 403, headers: { 'Retry-After': '3600' } }
    );
  }

  /* ── 2. Rate limiting on all API routes ── */
  if (pathname.startsWith('/api/')) {
    const { allowed, retryAfter } = checkRL(ip, pathname);
    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please slow down.', retryAfter },
        {
          status: 429,
          headers: {
            'Retry-After': String(retryAfter),
            'X-RateLimit-Limit': '0',
            'X-RateLimit-Remaining': '0',
          },
        }
      );
    }
  }

  /* ── 3. JWT protection on admin routes ── */
  // POST /api/orders is public (customers creating orders), GET/PATCH are admin-only
  if (pathname === '/api/orders' && method === 'POST') return res;

  // GET /api/settings is public (needed for Pixel, brand, useSiteBrand), POST is admin-only
  if (pathname === '/api/settings' && method === 'GET') return res;

  if (!isProtected(pathname)) return res;

  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    await jwtVerify(token, secret);
    return res;
  } catch {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized — session expired' }, { status: 401 });
    }
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('from', pathname);
    const redirect = NextResponse.redirect(loginUrl);
    redirect.cookies.set(COOKIE_NAME, '', { maxAge: 0, path: '/' });
    return redirect;
  }
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)).*)',
  ],
};
