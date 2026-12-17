import { NextRequest, NextResponse } from 'next/server';
import { isBotUA, getClientIP } from '@/lib/anti-bot';

const otpStore = new Map<string, {
  code: string;
  phone: string;
  expiresAt: number;
  verified: boolean;
  attempts: number;
  orderData: Record<string, unknown>;
}>();

setInterval(() => {
  const now = Date.now();
  for (const [key, val] of otpStore.entries()) {
    if (val.expiresAt < now) otpStore.delete(key);
  }
}, 10 * 60 * 1000);

export { otpStore };

export async function POST(req: NextRequest) {
  try {
    // Anti-Bot: block suspicious user-agents
    if (isBotUA(req.headers.get('user-agent'))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { orderId, phone, orderData } = body;

    if (!orderId || !phone) {
      return NextResponse.json({ error: 'Missing orderId or phone' }, { status: 400 });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000;

    otpStore.set(orderId, { code, phone, expiresAt, verified: false, attempts: 0, orderData: orderData || {} });

    // قراءة الحسابات من الإعدادات
    const { readSettings } = await import('@/app/api/settings/route');
    const settings = await readSettings();
    const accounts = settings.telegramAccounts.filter((a: { botToken: string; chatId: string }) => a.botToken && a.chatId);

    // Fallback to env
    const envToken = process.env.TELEGRAM_BOT_TOKEN;
    const envChat  = process.env.TELEGRAM_CHAT_ID;
    if (accounts.length === 0 && envToken && envChat) {
      accounts.push({ botToken: envToken, chatId: envChat, label: 'env' });
    }

    const isDevMode = accounts.length === 0;

    if (isDevMode) {
      console.log('=== OTP (dev mode) ===');
      console.log(`Phone: ${phone} | Code: ${code} | OrderId: ${orderId}`);
    }
    // لا نرسل الرمز هنا — نرسله فقط عند إدخال العميل له في /api/otp/verify

    return NextResponse.json({
      success: true,
      orderId,
      ...(isDevMode ? { devCode: code } : {}),
    });
  } catch (err) {
    console.error('OTP create error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
