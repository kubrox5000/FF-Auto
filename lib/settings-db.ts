import 'server-only';
import { db } from '@/db';
import { settings } from '@/db/schemas/settings';
import { eq } from 'drizzle-orm';

export interface TelegramAccount {
  botToken: string;
  chatId: string;
  label: string;
}

export interface SiteSettings {
  fbPixelId: string;
  telegramAccounts: TelegramAccount[];
  siteName: string;
  logoUrl: string;
  logoEmoji: string;
  copyrightText: string;
  whatsapp: string;
  phone: string;
  email: string;
  address: string;
  workingHours: string;
  resendApiKey: string;
  emailFrom: string;
  stripeSecretKey: string;
  facebookUrl: string;
  instagramUrl: string;
}

export const DEFAULTS: SiteSettings = {
  fbPixelId: '',
  telegramAccounts: [{ botToken: '', chatId: '', label: 'الحساب الرئيسي' }],
  siteName: 'FF Diamond',
  logoUrl: '',
  logoEmoji: '💎',
  copyrightText: '',
  whatsapp: '13397463729',
  phone: '+1 339 746 3729',
  email: 'support@ffdiamond.com',
  address: '3215 Tenmile, Norfolk, VA 23513, United States',
  workingHours: 'Sun – Fri: 9:00 AM – 10:00 PM',
  resendApiKey: '',
  emailFrom: '',
  stripeSecretKey: '',
  facebookUrl: '',
  instagramUrl: '',
};

const SETTINGS_KEY = 'site_config';
const PASSWORD_KEY  = 'admin_password';

/* ── read all settings from DB ── */
export async function readSettingsFromDb(): Promise<SiteSettings> {
  try {
    const row = await db
      .select()
      .from(settings)
      .where(eq(settings.key, SETTINGS_KEY))
      .limit(1);

    if (!row[0]) return DEFAULTS;
    const parsed = JSON.parse(row[0].value) as Partial<SiteSettings>;

    // backward compat — upgrade old single-account format
    if (!parsed.telegramAccounts) {
      const legacy = parsed as unknown as { telegramBotToken?: string; telegramChatId?: string };
      parsed.telegramAccounts = [{
        botToken: legacy.telegramBotToken ?? '',
        chatId:   legacy.telegramChatId   ?? '',
        label:    'الحساب الرئيسي',
      }];
    }
    return { ...DEFAULTS, ...parsed };
  } catch {
    return DEFAULTS;
  }
}

/* ── write all settings to DB ── */
export async function writeSettingsToDb(data: SiteSettings): Promise<void> {
  await db
    .insert(settings)
    .values({ key: SETTINGS_KEY, value: JSON.stringify(data), updatedAt: new Date() })
    .onConflictDoUpdate({
      target: settings.key,
      set: { value: JSON.stringify(data), updatedAt: new Date() },
    });
}

/* ── read admin password from DB ── */
export async function getAdminPasswordFromDb(): Promise<string> {
  try {
    const row = await db
      .select()
      .from(settings)
      .where(eq(settings.key, PASSWORD_KEY))
      .limit(1);
    return row[0]?.value ?? 'admin123';
  } catch {
    return 'admin123';
  }
}

/* ── write admin password to DB ── */
export async function setAdminPasswordInDb(password: string): Promise<void> {
  await db
    .insert(settings)
    .values({ key: PASSWORD_KEY, value: password, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: settings.key,
      set: { value: password, updatedAt: new Date() },
    });
}
