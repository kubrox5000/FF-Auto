'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useGeo } from '@/components/GeoProvider';
import { trackPurchase } from '@/lib/facebook-pixel';

function SuccessContent() {
  const { t, dir } = useGeo();
  const searchParams = useSearchParams();
  const orderId  = searchParams.get('orderId') || 'N/A';
  const diamonds = searchParams.get('diamonds') || '0';
  const playerId = searchParams.get('playerId') || '';
  const amount   = parseFloat(searchParams.get('amount') || '0');
  const isDemo   = searchParams.get('demo') === 'true';

  // Purchase pixel event — deduplicated by orderId + useRef guard
  const firedRef = useRef(false);
  useEffect(() => {
    if (firedRef.current) return;
    firedRef.current = true;
    trackPurchase({
      value: amount || 0,
      currency: 'USD',
      content_ids: [orderId],
      content_name: `Free Fire ${diamonds} Diamonds`,
      orderId,
    });
  }, [amount, orderId, diamonds]);

  return (
    <div style={{ direction: dir }} className="min-h-screen bg-[#0A0A0B] flex items-center justify-center px-4">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_30%,rgba(245,166,35,0.08)_0%,transparent_60%)]" />
      <div className="relative w-full max-w-md">
        <div className="bg-[#111114] border border-[#F5A623]/30 rounded-3xl p-8 text-center shadow-2xl">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#F5A623] to-[#FF6B2B] flex items-center justify-center gold-glow">
            <svg className="w-10 h-10 text-[#0A0A0B]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-[#E8E4DE] mb-2">{t.success.title}</h1>
          <p className="text-[#A8A298] mb-5">{t.success.subtitle}</p>

          {/* Order summary */}
          <div className="bg-[#1A1A1F] border border-[#1F1F24] rounded-2xl p-4 mb-5">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="text-2xl">💎</span>
                <span className="text-[#E8E4DE] font-semibold">{Number(diamonds).toLocaleString()} {t.packages.diamonds}</span>
              </div>
              <div className="text-end">
                <div className="text-[#A8A298] text-xs">{t.success.orderId}</div>
                <div className="text-[#E8E4DE] font-mono text-xs truncate max-w-[120px]">{orderId}</div>
              </div>
            </div>
            {playerId && (
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#1F1F24] text-sm">
                <span className="text-[#A8A298]">{t.order.playerId}</span>
                <span className="text-[#E8E4DE] font-mono">{playerId}</span>
              </div>
            )}
          </div>

          {/* ─── Notice Block 1: No Charge ─── */}
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 mb-3 text-start">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center shrink-0 mt-0.5">
                <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                </svg>
              </div>
              <div>
                <p className="text-emerald-400 font-bold text-sm mb-1">{t.success.noChargeTitle}</p>
                <p className="text-emerald-300/70 text-xs leading-relaxed">{t.success.noChargeDesc}</p>
              </div>
            </div>
          </div>

          {/* ─── Notice Block 2: Stock ─── */}
          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 mb-3 text-start">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center shrink-0 mt-0.5">
                <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                </svg>
              </div>
              <div>
                <p className="text-amber-400 font-bold text-sm mb-1">{t.success.stockTitle}</p>
                <p className="text-amber-300/70 text-xs leading-relaxed">{t.success.stockDesc}</p>
              </div>
            </div>
          </div>

          {/* ─── Notice Block 3: Support ─── */}
          <div className="rounded-2xl border border-blue-500/25 bg-blue-500/5 p-4 mb-5 text-start">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center shrink-0 mt-0.5">
                <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/>
                </svg>
              </div>
              <div>
                <p className="text-blue-400 font-bold text-sm mb-1">{t.success.supportTitle}</p>
                <p className="text-blue-300/70 text-xs leading-relaxed mb-2">{t.success.supportDesc}</p>
                <p className="text-[#A8A298]/60 text-xs italic">{t.success.supportNote}</p>
              </div>
            </div>
          </div>

          {isDemo && (
            <div className="bg-[#F5A623]/10 border border-[#F5A623]/30 rounded-xl px-4 py-3 mb-4 text-xs text-[#F5A623] text-start">
              🔧 Demo Mode — Add <code className="font-mono">STRIPE_SECRET_KEY</code> to enable real payments.
            </div>
          )}

          <Link href="/" className="btn-gold inline-block w-full py-3.5 rounded-xl font-bold text-base">
            {t.success.backHome}
          </Link>
        </div>
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="absolute text-xl" style={{ top: `${(i * 13) % 100}%`, left: `${(i * 17) % 100}%`, animation: `diamond-float ${2 + i * 0.3}s ease-in-out infinite`, animationDelay: `${i * 0.2}s`, opacity: 0.4 }}>💎</div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center"><div className="text-[#F5A623] text-4xl diamond-float">💎</div></div>}>
      <SuccessContent />
    </Suspense>
  );
}
