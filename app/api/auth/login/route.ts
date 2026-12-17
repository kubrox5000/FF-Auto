import { NextRequest, NextResponse } from 'next/server';
import { LoginSchema } from '@/lib/auth/validation';
import { verifyAdminCredentials } from '@/lib/auth/credentials';
import { signToken } from '@/lib/auth/jwt';
import { setAuthCookie } from '@/lib/auth/cookies';
import { checkRateLimit, resetRateLimit } from '@/lib/auth/rate-limit';

export async function POST(req: NextRequest) {
  // ── Rate limiting ──
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
           || req.headers.get('x-real-ip')
           || '127.0.0.1';

  const { allowed, remaining, resetAt } = checkRateLimit(ip);
  if (!allowed) {
    return NextResponse.json(
      { error: 'Too many login attempts. Try again in 15 minutes.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.ceil((resetAt - Date.now()) / 1000)),
          'X-RateLimit-Remaining': '0',
        },
      },
    );
  }

  // ── Parse & validate body ──
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Username and password are required.' },
      { status: 400 },
    );
  }

  const { username, password } = parsed.data;

  // ── Verify credentials ──
  const valid = await verifyAdminCredentials(username, password);
  if (!valid) {
    return NextResponse.json(
      { error: 'Invalid username or password.', remaining },
      { status: 401 },
    );
  }

  // ── Success: mint JWT & set cookie ──
  resetRateLimit(ip);
  const token = await signToken(username);
  const res   = NextResponse.json({ success: true });
  setAuthCookie(res, token);
  return res;
}
