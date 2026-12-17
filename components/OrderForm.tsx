'use client';

import { useState, useEffect, useRef } from 'react';
import { DiamondPackage, formatPrice } from '@/lib/packages';
import { useGeo } from './GeoProvider';
import PaymentModal from './PaymentModal';
import { useRouter } from 'next/navigation';
import { trackInitiateCheckout } from '@/lib/facebook-pixel';

interface OrderFormProps {
  selectedPackage: DiamondPackage | null;
}

export default function OrderForm({ selectedPackage }: OrderFormProps) {
  const { t, language, currencyRate, currencySymbol, dir } = useGeo();
  const [playerId, setPlayerId]           = useState('');
  const [playerIdError, setPlayerIdError] = useState('');
  const [playerIdTouched, setPlayerIdTouched] = useState(false);
  const [playerVerifying, setPlayerVerifying] = useState(false);
  const [playerVerified, setPlayerVerified]   = useState(false);   // remote OK
  const [playerName, setPlayerName]           = useState('');       // in-game name
  const [showModal, setShowModal]   = useState(false);
  const [error, setError]           = useState('');

  /** Format validation only (fast, local) */
  const validatePlayerId = (value: string): string => {
    const trimmed = value.trim();
    if (!trimmed) return t.errors.playerIdRequired;
    if (!/^\d+$/.test(trimmed)) return t.errors.playerIdInvalid;
    if (trimmed.length < 6)  return t.errors.playerIdTooShort;
    if (trimmed.length > 15) return t.errors.playerIdInvalid;
    return '';
  };

  /** Remote verification via /api/verify-player */
  const verifyRemote = async (uid: string) => {
    setPlayerVerifying(true);
    setPlayerVerified(false);
    setPlayerName('');
    setPlayerIdError('');
    try {
      const res  = await fetch(`/api/verify-player?uid=${uid}`);
      const data = await res.json() as { valid: boolean; name?: string; skipped?: boolean; reason?: string };
      if (data.valid) {
        setPlayerVerified(true);
        setPlayerName(data.name || '');
        setPlayerIdError('');
      } else {
        setPlayerVerified(false);
        const notFoundMsg =
          language === 'ar' ? 'معرف اللاعب غير موجود، تأكد من صحته' :
          language === 'fr' ? 'ID introuvable, vérifiez votre saisie' :
          language === 'es' ? 'ID no encontrado, verifica tu entrada' :
          language === 'pt' ? 'ID não encontrado, verifique o que digitou' :
          'Player ID not found — please double-check it';
        setPlayerIdError(notFoundMsg);
      }
    } catch {
      // Network error → fail open (don't block user)
      setPlayerVerified(true);
    } finally {
      setPlayerVerifying(false);
    }
  };
  const router = useRouter();

  /* ── Anti-Bot: honeypot field (hidden, bots fill it) ── */
  const [honeypot, setHoneypot] = useState('');

  /* ── Anti-Bot: timing (bots submit too fast) ── */
  const loadedAt = useRef(Date.now());
  const MIN_FILL_MS = 1500; // humans take at least 1.5s

  /* ── Anti-Bot: interaction signals ── */
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    // Record any real user interaction (mouse move / keydown / touch)
    const mark = () => setHasInteracted(true);
    window.addEventListener('mousemove', mark, { once: true });
    window.addEventListener('keydown',   mark, { once: true });
    window.addEventListener('touchstart',mark, { once: true });
    return () => {
      window.removeEventListener('mousemove', mark);
      window.removeEventListener('keydown',   mark);
      window.removeEventListener('touchstart',mark);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    /* ── Bot checks ── */
    // 1. Honeypot filled → silent block
    if (honeypot) return;

    // 2. Submitted too fast → likely bot
    if (Date.now() - loadedAt.current < MIN_FILL_MS) {
      setError(t.errors.packageRequired); // generic error, don't reveal reason
      return;
    }

    // 3. No real interaction signals
    if (!hasInteracted) {
      setError(t.errors.packageRequired);
      return;
    }

    /* ── Normal validation ── */
    if (!selectedPackage) { setError(t.errors.packageRequired); return; }
    const pidErr = validatePlayerId(playerId);
    if (pidErr) {
      setPlayerIdError(pidErr);
      setPlayerIdTouched(true);
      return;
    }
    // If not yet verified remotely, trigger verification first
    if (!playerVerified && !playerVerifying) {
      await verifyRemote(playerId.trim());
      // verifyRemote updates state asynchronously; re-check after await
      return; // user will see result and can click again if valid
    }
    if (playerVerifying) return;        // still checking
    if (playerIdError)   return;        // remote returned invalid

    // InitiateCheckout pixel event — deduplicated by package+playerId combo
    trackInitiateCheckout({
      value: selectedPackage.priceUSD,
      currency: 'USD',
      num_items: 1,
      content_name: `Free Fire ${selectedPackage.diamonds} Diamonds`,
      orderId: `${selectedPackage.id}_${playerId.trim()}`,
    });

    setShowModal(true);
  };

  const handleSuccess = () => {
    setShowModal(false);
    const orderId = `FF-${Date.now()}`;
    router.push(
      `/success?orderId=${orderId}&diamonds=${selectedPackage?.diamonds}&playerId=${encodeURIComponent(playerId)}&amount=${selectedPackage?.priceUSD ?? 0}`
    );
  };

  return (
    <>
      <div style={{ direction: dir }} className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-6">
        <h2 className="text-xl font-bold text-[#E8E4DE] mb-6">{t.order.title}</h2>
        <form onSubmit={handleSubmit} className="space-y-5" autoComplete="off">

          {/* ── Honeypot: invisible to real users, visible to bots ── */}
          <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}>
            <input
              type="text"
              name="website"
              tabIndex={-1}
              value={honeypot}
              onChange={e => setHoneypot(e.target.value)}
              autoComplete="off"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A8A298] mb-2">{t.order.playerId}</label>
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={playerId}
                onChange={e => {
                  const v = e.target.value.replace(/\D/g, '').slice(0, 15);
                  setPlayerId(v);
                  setPlayerVerified(false);
                  setPlayerName('');
                  if (playerIdTouched) setPlayerIdError(validatePlayerId(v));
                }}
                onBlur={() => {
                  setPlayerIdTouched(true);
                  const fmt = validatePlayerId(playerId);
                  if (fmt) { setPlayerIdError(fmt); return; }
                  setPlayerIdError('');
                  verifyRemote(playerId.trim());
                }}
                placeholder={t.order.playerIdPlaceholder}
                className={`w-full bg-[#1A1A1F] border rounded-xl px-4 py-3 text-[#E8E4DE] placeholder-[#A8A298]/50 focus:outline-none transition-all text-sm pl-10
                  ${playerIdTouched && playerIdError
                    ? 'border-red-500/60 focus:border-red-500 focus:ring-1 focus:ring-red-500/30'
                    : playerVerified
                      ? 'border-green-500/60 focus:border-green-500/60 focus:ring-1 focus:ring-green-500/20'
                      : playerVerifying
                        ? 'border-[#F5A623]/40 focus:border-[#F5A623]/50 focus:ring-1 focus:ring-[#F5A623]/20'
                        : 'border-[#1F1F24] focus:border-[#F5A623]/50 focus:ring-1 focus:ring-[#F5A623]/30'
                  }`}
                dir="ltr"
                autoComplete="off"
              />
              {/* Status icon */}
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                {playerVerifying ? (
                  <svg className="w-5 h-5 text-[#F5A623] animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                ) : playerIdTouched && playerIdError ? (
                  <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : playerVerified ? (
                  <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <span className="text-lg">🎮</span>
                )}
              </div>
            </div>

            {/* Verifying state */}
            {playerVerifying && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#F5A623]">
                <svg className="w-3.5 h-3.5 shrink-0 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
                {language === 'ar' ? 'جاري التحقق من المعرف...' : language === 'fr' ? 'Vérification en cours...' : language === 'es' ? 'Verificando ID...' : language === 'pt' ? 'Verificando ID...' : 'Verifying Player ID...'}
              </p>
            )}

            {/* Error message */}
            {!playerVerifying && playerIdTouched && playerIdError && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {playerIdError}
              </p>
            )}

            {/* Verified — show in-game name */}
            {!playerVerifying && playerVerified && !playerIdError && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-green-400">
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                {playerName
                  ? (language === 'ar' ? `✅ تم التحقق — اسم اللاعب: ${playerName}` : language === 'fr' ? `✅ Vérifié — Joueur: ${playerName}` : language === 'es' ? `✅ Verificado — Jugador: ${playerName}` : language === 'pt' ? `✅ Verificado — Jogador: ${playerName}` : `✅ Verified — Player: ${playerName}`)
                  : (language === 'ar' ? '✅ معرف اللاعب صحيح' : language === 'fr' ? '✅ ID valide' : language === 'es' ? '✅ ID válido' : language === 'pt' ? '✅ ID válido' : '✅ Player ID verified')
                }
              </p>
            )}

            {/* Default hint */}
            {!playerIdTouched && !playerVerifying && (
              <p className="mt-1.5 text-xs text-[#A8A298]/70">{t.order.playerIdHint}</p>
            )}
          </div>

          {selectedPackage && (
            <div className="bg-[#1A1A1F] border border-[#F5A623]/20 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-[#A8A298] mb-1">{t.order.package}</div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">💎</span>
                    <span className="text-[#E8E4DE] font-semibold">
                      {selectedPackage.diamonds.toLocaleString('en-US')} {t.packages.diamonds}
                    </span>
                  </div>
                </div>
                <div className="text-end">
                  <div className="text-xs text-[#A8A298] mb-1">{t.order.price}</div>
                  <div className="text-[#F5A623] font-bold text-lg">
                    {formatPrice(selectedPackage.priceUSD, currencyRate, currencySymbol)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!selectedPackage}
            className={`w-full py-4 rounded-xl font-bold text-base transition-all ${
              !selectedPackage
                ? 'bg-[#1A1A1F] text-[#A8A298] cursor-not-allowed border border-[#1F1F24]'
                : 'btn-gold cursor-pointer gold-glow'
            }`}
          >
            <span className="flex items-center justify-center gap-2">💳 {t.order.payButton}</span>
          </button>

          {/* ── Secure Payment Trust Bar ── */}
          <div className="rounded-xl border border-green-500/20 bg-green-500/5 px-4 py-3">
            <div className="flex items-center justify-center gap-2 mb-2">
              <svg className="w-4 h-4 text-green-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span className="text-xs font-bold text-green-400 uppercase tracking-wide">{t.order.secure}</span>
            </div>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              {[
                { label: 'SSL', color: '#22c55e' },
                { label: 'VISA', color: '#1A1F71' },
                { label: 'MC', color: '#EB001B' },
                { label: '3DS', color: '#F5A623' },
              ].map(b => (
                <div key={b.label}
                  className="flex items-center justify-center h-6 px-2.5 rounded-md text-white font-bold text-[10px]"
                  style={{ background: b.color }}>
                  {b.label}
                </div>
              ))}
              <div className="flex items-center justify-center h-6 px-2.5 rounded-md font-semibold text-[10px] bg-white text-[#1a1a1a]">G Pay</div>
              <div className="flex items-center justify-center h-6 px-2.5 rounded-md font-semibold text-[10px] bg-black text-white">🍎 Pay</div>
            </div>
          </div>
        </form>
      </div>

      {showModal && selectedPackage && (
        <PaymentModal
          selectedPackage={selectedPackage}
          playerId={playerId}
          onClose={() => setShowModal(false)}
          onSuccess={handleSuccess}
        />
      )}
    </>
  );
}
