'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useGeo } from './GeoProvider';
import { useSiteBrand } from '@/hooks/useSiteBrand';
import { LANGUAGES, CURRENCIES } from '@/lib/i18n';
import type { Language } from '@/lib/i18n';

export default function Navbar() {
  const { t, language, currency, currencySymbol, dir, setLanguage, setCurrency } = useGeo();
  const { siteName, logoUrl, logoEmoji } = useSiteBrand();
  const langInfo = LANGUAGES.find(l => l.code === language);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showCurrMenu, setShowCurrMenu] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const currRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setShowLangMenu(false);
      if (currRef.current && !currRef.current.contains(e.target as Node)) setShowCurrMenu(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <nav style={{ direction: dir }} className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 md:px-8 h-16">
      <div className="absolute inset-0 bg-[#0A0A0B]/90 backdrop-blur-md border-b border-[#1F1F24]" />
      <div className="relative flex items-center gap-2">
        {logoUrl ? (
          <Image src={logoUrl} alt={siteName} width={32} height={32} className="w-8 h-8 rounded-lg object-contain" />
        ) : (
          <span className="text-2xl diamond-float">{logoEmoji}</span>
        )}
        <span className="font-bold text-lg shimmer-text">{siteName}</span>
      </div>
      <div className="relative hidden md:flex items-center gap-6">
        <Link href="/" className="text-[#A8A298] hover:text-[#F5A623] transition-colors text-sm">{t.nav.home}</Link>
        <Link href="/#how-it-works" className="text-[#A8A298] hover:text-[#F5A623] transition-colors text-sm">{t.nav.howItWorks}</Link>
        <Link href="/track-order" className="flex items-center gap-1.5 text-[#A8A298] hover:text-[#F5A623] transition-colors text-sm">
          <span>🔍</span>
          <span>{language === 'ar' ? 'تتبع طلبك' : language === 'fr' ? 'Suivre commande' : language === 'es' ? 'Rastrear pedido' : language === 'pt' ? 'Rastrear pedido' : 'Track Order'}</span>
        </Link>
        <Link href="/faq" className="flex items-center gap-1.5 text-[#A8A298] hover:text-[#F5A623] transition-colors text-sm">
          <span>❓</span>
          <span>{language === 'ar' ? 'الأسئلة الشائعة' : language === 'fr' ? 'FAQ' : language === 'es' ? 'Preguntas' : language === 'pt' ? 'Perguntas' : 'FAQ'}</span>
        </Link>
        <Link href="/contact" className="flex items-center gap-1.5 text-[#A8A298] hover:text-[#F5A623] transition-colors text-sm">
          <span>📬</span>
          <span>{language === 'ar' ? 'تواصل معنا' : language === 'fr' ? 'Contact' : language === 'es' ? 'Contacto' : language === 'pt' ? 'Contato' : 'Contact Us'}</span>
        </Link>
      </div>
      <div className="relative flex items-center gap-2">
        {/* Language Dropdown */}
        <div ref={langRef} className="relative">
          <button onClick={() => { setShowLangMenu(v => !v); setShowCurrMenu(false); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A1A1F] border border-[#1F1F24] hover:border-[#F5A623]/40 text-sm text-[#A8A298] hover:text-[#E8E4DE] transition-all">
            <span>{langInfo?.flag}</span>
            <span className="hidden sm:inline">{langInfo?.name}</span>
            <svg className={`w-3 h-3 transition-transform ${showLangMenu ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {showLangMenu && (
            <div className="absolute top-full mt-1 end-0 w-36 bg-[#111114] border border-[#1F1F24] rounded-xl shadow-2xl overflow-hidden z-50">
              {LANGUAGES.map(l => (
                <button key={l.code} onClick={() => { setLanguage(l.code as Language); setShowLangMenu(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm transition-colors text-start ${language === l.code ? 'bg-[#F5A623]/15 text-[#F5A623]' : 'text-[#A8A298] hover:bg-[#1A1A1F] hover:text-[#E8E4DE]'}`}>
                  <span>{l.flag}</span><span>{l.name}</span>
                  {language === l.code && <span className="ms-auto text-[#F5A623] text-xs">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Currency Dropdown */}
        <div ref={currRef} className="relative">
          <button onClick={() => { setShowCurrMenu(v => !v); setShowLangMenu(false); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A1A1F] border border-[#1F1F24] hover:border-[#F5A623]/40 text-sm text-[#A8A298] hover:text-[#E8E4DE] transition-all">
            <span>{currencySymbol}</span>
            <span className="hidden sm:inline">{currency}</span>
            <svg className={`w-3 h-3 transition-transform ${showCurrMenu ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {showCurrMenu && (
            <div className="absolute top-full mt-1 end-0 w-44 bg-[#111114] border border-[#1F1F24] rounded-xl shadow-2xl overflow-hidden z-50 max-h-64 overflow-y-auto">
              {CURRENCIES.map(c => (
                <button key={c.code} onClick={() => { setCurrency(c.code); setShowCurrMenu(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm transition-colors text-start ${currency === c.code ? 'bg-[#F5A623]/15 text-[#F5A623]' : 'text-[#A8A298] hover:bg-[#1A1A1F] hover:text-[#E8E4DE]'}`}>
                  <span className="w-6 text-center font-bold text-xs">{c.symbol}</span>
                  <span className="flex-1">{c.code}</span>
                  <span className="text-[#A8A298]/50 text-xs hidden sm:inline">{c.name.split(' ')[0]}</span>
                  {currency === c.code && <span className="text-[#F5A623] text-xs">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
