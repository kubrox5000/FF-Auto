'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Language } from '@/lib/i18n';
import { translations, CURRENCIES, LANGUAGES } from '@/lib/i18n';
import { usePathname } from 'next/navigation';
import type { GeoData } from '@/lib/geo';

export type { GeoData };

type Translations = typeof translations.en;

interface GeoState {
  language:       Language;
  currency:       string;
  currencySymbol: string;
  currencyRate:   number;
  countryCode:    string;
  isLoading:      boolean;
  dir:            'ltr' | 'rtl';
  t:              Translations;
  setLanguage:    (lang: Language) => void;
  setCurrency:    (code: string)   => void;
}

const GeoContext = createContext<GeoState | null>(null);

const COUNTRY_TO_GEO: Record<string, { language: Language; currency: string; symbol: string }> = {
  DZ: { language: 'ar', currency: 'DZD', symbol: 'دج' },
  MA: { language: 'ar', currency: 'MAD', symbol: 'درهم' },
  TN: { language: 'ar', currency: 'TND', symbol: 'د.ت' },
  EG: { language: 'ar', currency: 'EGP', symbol: 'ج.م' },
  SA: { language: 'ar', currency: 'SAR', symbol: 'ر.س' },
  AE: { language: 'ar', currency: 'AED', symbol: 'د.إ' },
  KW: { language: 'ar', currency: 'KWD', symbol: 'د.ك' },
  QA: { language: 'ar', currency: 'QAR', symbol: 'ر.ق' },
  BH: { language: 'ar', currency: 'BHD', symbol: 'د.ب' },
  OM: { language: 'ar', currency: 'OMR', symbol: 'ر.ع.' },
  IQ: { language: 'ar', currency: 'IQD', symbol: 'ع.د' },
  JO: { language: 'ar', currency: 'JOD', symbol: 'د.أ' },
  LB: { language: 'ar', currency: 'USD', symbol: '$' },
  FR: { language: 'fr', currency: 'EUR', symbol: '€' },
  BE: { language: 'fr', currency: 'EUR', symbol: '€' },
  CH: { language: 'fr', currency: 'CHF', symbol: 'Fr' },
  SN: { language: 'fr', currency: 'XOF', symbol: 'CFA' },
  CA: { language: 'fr', currency: 'CAD', symbol: 'CA$' },
  ES: { language: 'es', currency: 'EUR', symbol: '€' },
  AR: { language: 'es', currency: 'ARS', symbol: '$' },
  MX: { language: 'es', currency: 'MXN', symbol: 'MX$' },
  CL: { language: 'es', currency: 'CLP', symbol: '$' },
  CO: { language: 'es', currency: 'COP', symbol: '$' },
  PE: { language: 'es', currency: 'PEN', symbol: 'S/' },
  PT: { language: 'pt', currency: 'EUR', symbol: '€' },
  US: { language: 'en', currency: 'USD', symbol: '$' },
  GB: { language: 'en', currency: 'GBP', symbol: '£' },
  AU: { language: 'en', currency: 'AUD', symbol: 'A$' },
  IN: { language: 'en', currency: 'INR', symbol: '₹' },
  TR: { language: 'en', currency: 'TRY', symbol: '₺' },
  NG: { language: 'en', currency: 'NGN', symbol: '₦' },
  BR: { language: 'pt', currency: 'BRL', symbol: 'R$' },
};

const STATIC_RATES: Record<string, number> = {
  USD: 1, EUR: 0.92, GBP: 0.79, DZD: 134.5, MAD: 9.9, TND: 3.11, EGP: 49.5,
  SAR: 3.75, AED: 3.67, KWD: 0.307, QAR: 3.64, BHD: 0.376, OMR: 0.385,
  IQD: 1309, JOD: 0.71, CHF: 0.89, CAD: 1.36, XOF: 603, ARS: 890, MXN: 17.2,
  CLP: 920, COP: 3900, PEN: 3.75, AUD: 1.53, INR: 83.4, TRY: 32.5, NGN: 1580,
  BRL: 4.97,
};

function persistLanguageCookie(lang: Language) {
  try {
    document.cookie = `ff_lang=${lang}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  } catch { /* ignore */ }
}

async function detectGeoClient(): Promise<{ language: Language; currency: string; symbol: string; rate: number; countryCode: string } | null> {
  try {
    const r = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(4000) });
    if (!r.ok) return null;
    const d = await r.json() as { country_code?: string };
    const cc = d.country_code;
    if (!cc) return null;
    const cfg = COUNTRY_TO_GEO[cc];
    if (!cfg) return null;
    return { language: cfg.language, currency: cfg.currency, symbol: cfg.symbol, rate: STATIC_RATES[cfg.currency] ?? 1, countryCode: cc };
  } catch { return null; }
}

export function GeoProvider({ children, initialGeo }: { children: React.ReactNode; initialGeo?: GeoData }) {
  const serverIsReal = !!(initialGeo && initialGeo.country_code !== 'SA');
  const pathname = usePathname();
  const init = initialGeo ?? { language: 'ar' as Language, currency: 'SAR', currency_symbol: 'ر.س', currency_rate: 3.75, country_code: 'SA', dir: 'rtl' as const };

  const [language, setLang]           = useState<Language>(init.language as Language);
  const [currency, setCurr]           = useState<string>(init.currency);
  const [currencySymbol, setCurrSym]  = useState<string>(init.currency_symbol);
  const [currencyRate, setCurrRate]   = useState<number>(init.currency_rate);
  const [countryCode, setCountryCode] = useState<string>(init.country_code);
  const [isLoading, setIsLoading]     = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ff_geo_override');
      if (saved) {
        const parsed = JSON.parse(saved) as { language: Language; currency: string; symbol: string; rate: number; countryCode: string };
        setLang(parsed.language); setCurr(parsed.currency); setCurrSym(parsed.symbol);
        setCurrRate(parsed.rate); setCountryCode(parsed.countryCode);
        persistLanguageCookie(parsed.language);
        return;
      }
    } catch { /* ignore */ }
    if (serverIsReal) return;
    setIsLoading(true);
    detectGeoClient().then(result => {
      if (result) {
        setLang(result.language); setCurr(result.currency); setCurrSym(result.symbol);
        setCurrRate(result.rate); setCountryCode(result.countryCode);
      }
      setIsLoading(false);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const tr = translations[language];
    const d = tr?.dir ?? 'ltr';
    document.documentElement.setAttribute('dir', d);
    document.documentElement.setAttribute('lang', language === 'pt' ? 'pt-BR' : language);
    if (tr?.siteTitle) document.title = tr.siteTitle;
  }, [language, pathname]);

  const t   = translations[language] ?? translations.en;
  const dir = (t.dir ?? 'ltr') as 'ltr' | 'rtl';

  const setLanguage = (lang: Language) => {
    setLang(lang);
    try {
      localStorage.setItem('ff_geo_override', JSON.stringify({ language: lang, currency, symbol: currencySymbol, rate: currencyRate, countryCode }));
    } catch { /* ignore */ }
    persistLanguageCookie(lang);
    // Reload so every section re-renders in the newly selected language
    if (lang !== language && typeof window !== 'undefined') window.location.reload();
  };

  const setCurrency = (code: string) => {
    const curr = CURRENCIES.find(c => c.code === code);
    if (!curr) return;
    setCurr(code); setCurrSym(curr.symbol); setCurrRate(curr.rate);
    try {
      localStorage.setItem('ff_geo_override', JSON.stringify({ language, currency: code, symbol: curr.symbol, rate: curr.rate, countryCode }));
    } catch { /* ignore */ }
  };

  return (
    <GeoContext.Provider value={{ language, currency, currencySymbol, currencyRate, countryCode, isLoading, dir, t, setLanguage, setCurrency }}>
      {children}
    </GeoContext.Provider>
  );
}

export function useGeo(): GeoState {
  const ctx = useContext(GeoContext);
  if (!ctx) throw new Error('useGeo must be used inside <GeoProvider>');
  return ctx;
}
