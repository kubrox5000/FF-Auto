import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/recaptcha/verify
 * Body: { token: string }
 * Returns: { success: boolean }
 */
export async function POST(req: NextRequest) {
  try {
    const { token } = await req.json() as { token?: string };

    if (!token) {
      return NextResponse.json({ success: false, error: 'missing_token' }, { status: 400 });
    }

    const secretKey = process.env.RECAPTCHA_SECRET_KEY;
    if (!secretKey) {
      // No secret key configured — pass through in dev
      return NextResponse.json({ success: true });
    }

    const verifyRes = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `secret=${encodeURIComponent(secretKey)}&response=${encodeURIComponent(token)}`,
    });

    const data = await verifyRes.json() as { success: boolean; 'error-codes'?: string[] };

    if (!data.success) {
      return NextResponse.json(
        { success: false, error: 'captcha_failed', codes: data['error-codes'] },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('reCAPTCHA verify error:', err);
    return NextResponse.json({ success: false, error: 'internal_error' }, { status: 500 });
  }
}
