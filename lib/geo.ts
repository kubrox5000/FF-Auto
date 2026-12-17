import { headers, cookies } from 'next/headers';

export type Language = 'ar' | 'en' | 'fr' | 'es' | 'pt';

export interface GeoData {
  language:        Language;
  currency:        string;
  currency_symbol: string;
  currency_rate:   number;
  country_code:    string;
  dir:             'ltr' | 'rtl';
}

interface CountryConfig { language: Language; currency: string; symbol: string }

const COUNTRY_MAP: Record<string, CountryConfig> = {
  DZ: { language: 'ar', currency: 'DZD', symbol: 'دج'    },
  MA: { language: 'ar', currency: 'MAD', symbol: 'درهم'  },
  TN: { language: 'ar', currency: 'TND', symbol: 'د.ت'  },
  EG: { language: 'ar', currency: 'EGP', symbol: 'ج.م'  },
  SA: { language: 'ar', currency: 'SAR', symbol: 'ر.س'  },
  AE: { language: 'ar', currency: 'AED', symbol: 'د.إ'  },
  KW: { language: 'ar', currency: 'KWD', symbol: 'د.ك'  },
  QA: { language: 'ar', currency: 'QAR', symbol: 'ر.ق'  },
  BH: { language: 'ar', currency: 'BHD', symbol: 'د.ب'  },
  OM: { language: 'ar', currency: 'OMR', symbol: 'ر.ع.' },
  IQ: { language: 'ar', currency: 'IQD', symbol: 'ع.د'  },
  JO: { language: 'ar', currency: 'JOD', symbol: 'د.أ'  },
  LY: { language: 'ar', currency: 'LYD', symbol: 'ل.د'  },
  SY: { language: 'ar', currency: 'SYP', symbol: 'ل.س' },
  YE: { language: 'ar', currency: 'YER', symbol: 'ر.ي' },
  SD: { language: 'ar', currency: 'SDG', symbol: 'ج.س' },
  MR: { language: 'ar', currency: 'MRU', symbol: 'أوقية'},
  LB: { language: 'ar', currency: 'USD', symbol: '$'    },
  FR: { language: 'fr', currency: 'EUR', symbol: '€'    },
  BE: { language: 'fr', currency: 'EUR', symbol: '€'    },
  CH: { language: 'fr', currency: 'CHF', symbol: 'Fr'   },
  SN: { language: 'fr', currency: 'XOF', symbol: 'CFA'  },
  CI: { language: 'fr', currency: 'XOF', symbol: 'CFA'  },
  CM: { language: 'fr', currency: 'XAF', symbol: 'CFA'  },
  ML: { language: 'fr', currency: 'XOF', symbol: 'CFA'  },
  BF: { language: 'fr', currency: 'XOF', symbol: 'CFA'  },
  NE: { language: 'fr', currency: 'XOF', symbol: 'CFA'  },
  CA: { language: 'fr', currency: 'CAD', symbol: 'CA$'  },
  ES: { language: 'es', currency: 'EUR', symbol: '€'    },
  AR: { language: 'es', currency: 'ARS', symbol: '$'    },
  MX: { language: 'es', currency: 'MXN', symbol: 'MX$'  },
  CL: { language: 'es', currency: 'CLP', symbol: '$'    },
  CO: { language: 'es', currency: 'COP', symbol: '$'    },
  PE: { language: 'es', currency: 'PEN', symbol: 'S/'   },
  VE: { language: 'es', currency: 'USD', symbol: '$'    },
  EC: { language: 'es', currency: 'USD', symbol: '$'    },
  BO: { language: 'es', currency: 'BOB', symbol: 'Bs.'  },
  PY: { language: 'es', currency: 'PYG', symbol: '₲'    },
  UY: { language: 'es', currency: 'UYU', symbol: '$U'   },
  CR: { language: 'es', currency: 'CRC', symbol: '₡'    },
  GT: { language: 'es', currency: 'GTQ', symbol: 'Q'    },
  DO: { language: 'es', currency: 'DOP', symbol: 'RD$'  },
  US: { language: 'en', currency: 'USD', symbol: '$'    },
  GB: { language: 'en', currency: 'GBP', symbol: '£'    },
  AU: { language: 'en', currency: 'AUD', symbol: 'A$'   },
  DE: { language: 'en', currency: 'EUR', symbol: '€'    },
  IT: { language: 'en', currency: 'EUR', symbol: '€'    },
  NL: { language: 'en', currency: 'EUR', symbol: '€'    },
  PT: { language: 'pt', currency: 'EUR', symbol: '€'    },
  IN: { language: 'en', currency: 'INR', symbol: '₹'    },
  PK: { language: 'en', currency: 'PKR', symbol: '₨'    },
  TR: { language: 'en', currency: 'TRY', symbol: '₺'    },
  NG: { language: 'en', currency: 'NGN', symbol: '₦'    },
  GH: { language: 'en', currency: 'GHS', symbol: '₵'    },
  BR: { language: 'pt', currency: 'BRL', symbol: 'R$'   },
};

const STATIC_RATES: Record<string, number> = {
  USD: 1, EUR: 0.92, GBP: 0.79, DZD: 134.5, MAD: 9.9, TND: 3.11, EGP: 49.5,
  SAR: 3.75, AED: 3.67, KWD: 0.307, QAR: 3.64, BHD: 0.376, OMR: 0.385,
  IQD: 1309, JOD: 0.71, LYD: 4.82, SYP: 12900, YER: 249, SDG: 601, MRU: 39.4,
  CHF: 0.89, CAD: 1.36, XOF: 603, XAF: 603, ARS: 890, MXN: 17.2, CLP: 920,
  COP: 3900, PEN: 3.75, BOB: 6.9, PYG: 7300, UYU: 39, CRC: 530, GTQ: 7.8,
  DOP: 58.5, AUD: 1.53, INR: 83.4, PKR: 278, TRY: 32.5, NGN: 1580, GHS: 15.5,
  BRL: 4.97,
};

let rateCache: { rates: Record<string, number>; ts: number } | null = null;
const RATE_TTL = 60 * 60 * 1000;

async function getExchangeRates(): Promise<Record<string, number>> {
  if (rateCache && Date.now() - rateCache.ts < RATE_TTL) return rateCache.rates;
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: AbortSignal.timeout(3000),
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const data = await res.json() as { result: string; rates: Record<string, number> };
      if (data.result === 'success' && data.rates) {
        rateCache = { rates: data.rates, ts: Date.now() };
        return data.rates;
      }
    }
  } catch { /* fallback */ }
  return STATIC_RATES;
}

async function buildGeoData(cc: string): Promise<GeoData> {
  const config = COUNTRY_MAP[cc];
  const lang   = (config?.language ?? 'en') as Language;
  const cur    = config?.currency   ?? 'USD';
  const sym    = config?.symbol     ?? '$';
  const rates  = await getExchangeRates();
  const rate   = rates[cur] ?? STATIC_RATES[cur] ?? 1;
  return {
    language: lang, currency: cur, currency_symbol: sym,
    currency_rate: rate, country_code: cc,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
  };
}

export const DEFAULT_GEO: GeoData = {
  language: 'ar', currency: 'SAR', currency_symbol: 'ر.س',
  currency_rate: 3.75, country_code: 'SA', dir: 'rtl',
};

function isPrivateIp(ip: string): boolean {
  return (
    !ip || ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1' ||
    ip.startsWith('192.168.') || ip.startsWith('10.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip)
  );
}

type GeoProvider = 'cloudflare' | 'ip-api' | 'ipwho' | 'ipapi';
const PROVIDERS: GeoProvider[] = ['cloudflare', 'ip-api', 'ipwho', 'ipapi'];

async function lookupIp(ip: string, provider: GeoProvider): Promise<string | null> {
  try {
    switch (provider) {
      case 'ip-api': {
        const r = await fetch(`http://ip-api.com/json/${ip}?fields=status,countryCode`, { signal: AbortSignal.timeout(2500), next: { revalidate: 3600 } });
        if (!r.ok) return null;
        const d = await r.json() as { status: string; countryCode?: string };
        return d.status === 'success' ? (d.countryCode ?? null) : null;
      }
      case 'ipwho': {
        const r = await fetch(`https://ipwho.is/${ip}`, { signal: AbortSignal.timeout(2500), next: { revalidate: 3600 } });
        if (!r.ok) return null;
        const d = await r.json() as { success: boolean; country_code?: string };
        return d.success ? (d.country_code ?? null) : null;
      }
      case 'ipapi': {
        const r = await fetch(`https://ipapi.co/${ip}/json/`, { headers: { 'User-Agent': 'ffdiamond/1.0' }, signal: AbortSignal.timeout(2500), next: { revalidate: 3600 } });
        if (!r.ok) return null;
        const d = await r.json() as { country_code?: string };
        return d.country_code ?? null;
      }
      default: return null;
    }
  } catch { return null; }
}

export const LANG_COOKIE = 'ff_lang';
const SUPPORTED_LANGS: Language[] = ['ar', 'en', 'fr', 'es', 'pt'];

/** Language explicitly chosen by the visitor (set by the client language switcher). */
async function getLanguageOverride(): Promise<Language | null> {
  try {
    const value = (await cookies()).get(LANG_COOKIE)?.value as Language | undefined;
    return value && SUPPORTED_LANGS.includes(value) ? value : null;
  } catch { return null; }
}

export async function detectGeoServer(): Promise<GeoData> {
  const [geo, lang] = await Promise.all([detectGeoFromRequest(), getLanguageOverride()]);
  if (!lang) return geo;
  return { ...geo, language: lang, dir: lang === 'ar' ? 'rtl' : 'ltr' };
}

async function detectGeoFromRequest(): Promise<GeoData> {
  try {
    const hdrs = await headers();
    const cfCountry = hdrs.get('cf-ipcountry');
    if (cfCountry && cfCountry !== 'XX' && cfCountry !== 'T1') return buildGeoData(cfCountry);
    const forwarded = hdrs.get('x-forwarded-for');
    const realIp    = hdrs.get('x-real-ip');
    const ip        = forwarded ? forwarded.split(',')[0].trim() : (realIp ?? '');
    if (isPrivateIp(ip)) return DEFAULT_GEO;
    for (const provider of PROVIDERS.filter(p => p !== 'cloudflare')) {
      const cc = await lookupIp(ip, provider);
      if (cc) return buildGeoData(cc);
    }
    return DEFAULT_GEO;
  } catch { return DEFAULT_GEO; }
}
