import { NextRequest, NextResponse } from 'next/server';
import {
  readSettingsFromDb,
  writeSettingsToDb,
  DEFAULTS,
  type SiteSettings,
  type TelegramAccount,
} from '@/lib/settings-db';

// Re-export SiteSettings + TelegramAccount so existing imports don't break
export type { SiteSettings, TelegramAccount };

// Legacy helper — kept for any remaining imports (now reads from DB)
export async function readSettings(): Promise<SiteSettings> {
  return readSettingsFromDb();
}

function maskToken(token: string): string {
  if (!token) return '';
  return token.slice(0, 10) + '••••••••';
}

export async function GET() {
  const s = await readSettingsFromDb();
  return NextResponse.json({
    fbPixelId:     s.fbPixelId,
    siteName:      s.siteName,
    logoUrl:       s.logoUrl,
    logoEmoji:     s.logoEmoji,
    copyrightText: s.copyrightText,
    whatsapp:      s.whatsapp,
    phone:         s.phone,
    email:         s.email,
    address:       s.address,
    workingHours:  s.workingHours,
    resendApiKey:  maskToken(s.resendApiKey),
    emailFrom:     s.emailFrom,
    stripeSecretKey: maskToken(s.stripeSecretKey),
    telegramAccounts: s.telegramAccounts.map(a => ({
      label:    a.label,
      chatId:   a.chatId,
      botToken: maskToken(a.botToken),
    })),
    facebookUrl:  s.facebookUrl,
    instagramUrl: s.instagramUrl,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as Partial<SiteSettings> & {
      telegramAccounts?: Array<{ botToken: string; chatId: string; label: string }>;
    };
    const current = await readSettingsFromDb();

    // Merge accounts — preserve real token if masked value sent back
    const incoming = body.telegramAccounts ?? current.telegramAccounts;
    const merged: TelegramAccount[] = incoming.map((acc, i) => ({
      label:    acc.label    || `الحساب ${i + 1}`,
      chatId:   acc.chatId   ?? current.telegramAccounts[i]?.chatId   ?? '',
      botToken: acc.botToken?.includes('••')
        ? (current.telegramAccounts[i]?.botToken ?? '')
        : (acc.botToken ?? current.telegramAccounts[i]?.botToken ?? ''),
    }));

    const updated: SiteSettings = {
      fbPixelId:        body.fbPixelId  ?? current.fbPixelId,
      telegramAccounts: merged,
      siteName:      (body.siteName  ?? current.siteName)  || DEFAULTS.siteName,
      logoUrl:       body.logoUrl    ?? current.logoUrl,
      logoEmoji:     (body.logoEmoji ?? current.logoEmoji) || '💎',
      copyrightText: body.copyrightText ?? current.copyrightText,
      whatsapp:      body.whatsapp     ?? current.whatsapp,
      phone:         body.phone        ?? current.phone,
      email:         body.email        ?? current.email,
      address:       body.address      ?? current.address,
      workingHours:  body.workingHours  ?? current.workingHours,
      resendApiKey: (body.resendApiKey ?? '').includes('••')
        ? current.resendApiKey
        : (body.resendApiKey ?? current.resendApiKey),
      emailFrom:     body.emailFrom    ?? current.emailFrom,
      stripeSecretKey: (body.stripeSecretKey ?? '').includes('••')
        ? current.stripeSecretKey
        : (body.stripeSecretKey ?? current.stripeSecretKey),
      facebookUrl:  body.facebookUrl  ?? current.facebookUrl,
      instagramUrl: body.instagramUrl ?? current.instagramUrl,
    };

    await writeSettingsToDb(updated);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Settings save error:', err);
    return NextResponse.json({ success: false, error: 'Failed to save' }, { status: 500 });
  }
}
