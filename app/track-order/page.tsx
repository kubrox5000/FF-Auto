'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { useSiteBrand } from '@/hooks/useSiteBrand';

/* ─── types ─── */
interface TrackedOrder {
  id: string;
  playerId: string;
  diamonds: number;
  packageId: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  currency: string;
  amountPaid: number | null;
  priceUsd: number;
  fullName: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

/* ─── status helpers ─── */
const STATUS_CONFIG = {
  pending: {
    label:    { ar: 'قيد المعالجة', en: 'Processing', fr: 'En cours', es: 'Procesando' },
    icon:     '⏳',
    color:    'text-yellow-400',
    bg:       'bg-yellow-400/10',
    border:   'border-yellow-400/30',
    barColor: 'bg-yellow-400',
    progress: 40,
  },
  completed: {
    label:    { ar: 'مكتمل ✅', en: 'Completed ✅', fr: 'Terminé ✅', es: 'Completado ✅' },
    icon:     '✅',
    color:    'text-green-400',
    bg:       'bg-green-400/10',
    border:   'border-green-400/30',
    barColor: 'bg-green-400',
    progress: 100,
  },
  failed: {
    label:    { ar: 'فشل الطلب', en: 'Failed', fr: 'Échoué', es: 'Fallido' },
    icon:     '❌',
    color:    'text-red-400',
    bg:       'bg-red-400/10',
    border:   'border-red-400/30',
    barColor: 'bg-red-500',
    progress: 100,
  },
  refunded: {
    label:    { ar: 'تم الاسترداد', en: 'Refunded', fr: 'Remboursé', es: 'Reembolsado' },
    icon:     '↩️',
    color:    'text-blue-400',
    bg:       'bg-blue-400/10',
    border:   'border-blue-400/30',
    barColor: 'bg-blue-400',
    progress: 100,
  },
};

const LABELS = {
  ar: {
    title: 'تتبع طلبك',
    subtitle: 'أدخل رقم الطلب أو معرف اللاعب لمعرفة حالة طلبك',
    placeholder: 'رقم الطلب (FF-...) أو معرف اللاعب',
    search: 'بحث',
    searching: 'جارٍ البحث...',
    notFound: 'لم يتم العثور على أي طلب بهذا الرقم أو المعرف',
    notFoundHint: 'تأكد من صحة رقم الطلب أو معرف اللاعب وحاول مرة أخرى',
    orderId: 'رقم الطلب',
    playerId: 'معرف اللاعب',
    diamonds: 'الماسات',
    amount: 'المبلغ المدفوع',
    date: 'تاريخ الطلب',
    lastUpdate: 'آخر تحديث',
    notes: 'ملاحظات',
    backHome: 'العودة للرئيسية',
    multipleResults: 'تم العثور على طلبات متعددة لهذا المعرف',
    steps: {
      received:   'تم استلام الطلب',
      processing: 'جارٍ المعالجة',
      delivered:  'تم التسليم',
    },
  },
  en: {
    title: 'Track Your Order',
    subtitle: 'Enter your order ID or Player ID to check your order status',
    placeholder: 'Order ID (FF-...) or Player ID',
    search: 'Search',
    searching: 'Searching...',
    notFound: 'No order found with this ID',
    notFoundHint: 'Double-check your order ID or Player ID and try again',
    orderId: 'Order ID',
    playerId: 'Player ID',
    diamonds: 'Diamonds',
    amount: 'Amount Paid',
    date: 'Order Date',
    lastUpdate: 'Last Update',
    notes: 'Notes',
    backHome: 'Back to Home',
    multipleResults: 'Multiple orders found for this Player ID',
    steps: {
      received:   'Order Received',
      processing: 'Processing',
      delivered:  'Delivered',
    },
  },
  fr: {
    title: 'Suivre votre commande',
    subtitle: 'Entrez votre numéro de commande ou votre ID joueur',
    placeholder: 'N° commande (FF-...) ou ID joueur',
    search: 'Rechercher',
    searching: 'Recherche...',
    notFound: 'Aucune commande trouvée avec cet identifiant',
    notFoundHint: 'Vérifiez votre numéro de commande ou ID joueur',
    orderId: 'N° Commande',
    playerId: 'ID Joueur',
    diamonds: 'Diamants',
    amount: 'Montant payé',
    date: 'Date de commande',
    lastUpdate: 'Dernière mise à jour',
    notes: 'Notes',
    backHome: 'Retour à l\'accueil',
    multipleResults: 'Plusieurs commandes trouvées pour cet ID',
    steps: {
      received:   'Commande reçue',
      processing: 'En cours',
      delivered:  'Livré',
    },
  },
  es: {
    title: 'Rastrear Pedido',
    subtitle: 'Ingresa tu ID de pedido o ID de jugador para ver el estado',
    placeholder: 'ID de pedido (FF-...) o ID de jugador',
    search: 'Buscar',
    searching: 'Buscando...',
    notFound: 'No se encontró ningún pedido con este ID',
    notFoundHint: 'Verifica tu ID de pedido o ID de jugador e intenta de nuevo',
    orderId: 'ID de Pedido',
    playerId: 'ID de Jugador',
    diamonds: 'Diamantes',
    amount: 'Monto pagado',
    date: 'Fecha del pedido',
    lastUpdate: 'Última actualización',
    notes: 'Notas',
    backHome: 'Volver al inicio',
    multipleResults: 'Múltiples pedidos encontrados para este ID',
    steps: {
      received:   'Pedido recibido',
      processing: 'Procesando',
      delivered:  'Entregado',
    },
  },
};

function formatDate(d: string) {
  return new Date(d).toLocaleString('en-GB', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function OrderCard({ order, lang }: { order: TrackedOrder; lang: keyof typeof LABELS }) {
  const L = LABELS[lang];
  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  const statusLabel = cfg.label[lang] || cfg.label.en;

  const steps = [
    { key: 'received',   icon: '📋', done: true },
    { key: 'processing', icon: '⚙️', done: order.status !== 'pending' },
    { key: 'delivered',  icon: '💎', done: order.status === 'completed' },
  ] as const;

  return (
    <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl overflow-hidden">
      {/* Status header */}
      <div className={`px-6 py-4 flex items-center justify-between border-b border-[#1F1F24] ${cfg.bg}`}>
        <div className="flex items-center gap-3">
          <span className="text-2xl">{cfg.icon}</span>
          <div>
            <p className="text-xs text-[#A8A298] mb-0.5">{L.orderId}</p>
            <p className="font-mono font-bold text-[#E8E4DE] text-sm">{order.id}</p>
          </div>
        </div>
        <span className={`text-sm font-bold px-3 py-1.5 rounded-full border ${cfg.color} ${cfg.bg} ${cfg.border}`}>
          {statusLabel}
        </span>
      </div>

      {/* Progress bar */}
      {order.status !== 'failed' && (
        <div className="px-6 pt-5">
          <div className="flex items-center justify-between mb-2">
            {steps.map((step, i) => (
              <div key={step.key} className="flex-1 flex flex-col items-center gap-1.5">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-base border-2 transition-all
                  ${step.done
                    ? `${cfg.bg} ${cfg.border} ${cfg.color}`
                    : 'bg-[#1A1A1F] border-[#1F1F24] text-[#A8A298]/40'}`}>
                  {step.icon}
                </div>
                <span className={`text-xs text-center leading-tight ${step.done ? cfg.color : 'text-[#A8A298]/40'}`}>
                  {L.steps[step.key]}
                </span>
                {i < steps.length - 1 && (
                  <div className="absolute" />
                )}
              </div>
            ))}
          </div>
          {/* connector line */}
          <div className="relative h-1.5 bg-[#1A1A1F] rounded-full mx-4 mb-5 -mt-8">
            <div
              className={`h-full rounded-full transition-all duration-700 ${cfg.barColor}`}
              style={{ width: `${cfg.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Details */}
      <div className="px-6 pb-6 grid grid-cols-2 gap-3 text-sm mt-2">
        <div className="bg-[#0A0A0B] rounded-xl p-3 border border-[#1F1F24]">
          <p className="text-[#A8A298]/60 text-xs mb-1">{L.playerId}</p>
          <p className="font-mono text-[#E8E4DE] font-medium text-xs truncate">{order.playerId}</p>
        </div>
        <div className="bg-[#0A0A0B] rounded-xl p-3 border border-[#1F1F24]">
          <p className="text-[#A8A298]/60 text-xs mb-1">{L.diamonds}</p>
          <p className="text-[#F5A623] font-bold">💎 {order.diamonds.toLocaleString()}</p>
        </div>
        <div className="bg-[#0A0A0B] rounded-xl p-3 border border-[#1F1F24]">
          <p className="text-[#A8A298]/60 text-xs mb-1">{L.amount}</p>
          <p className="text-[#E8E4DE] font-semibold">
            {order.currency || 'USD'} {(order.amountPaid ?? order.priceUsd).toFixed(2)}
          </p>
        </div>
        <div className="bg-[#0A0A0B] rounded-xl p-3 border border-[#1F1F24]">
          <p className="text-[#A8A298]/60 text-xs mb-1">{L.date}</p>
          <p className="text-[#E8E4DE] text-xs">{formatDate(order.createdAt)}</p>
        </div>
        {order.notes && (
          <div className="col-span-2 bg-[#0A0A0B] rounded-xl p-3 border border-[#1F1F24]">
            <p className="text-[#A8A298]/60 text-xs mb-1">{L.notes}</p>
            <p className="text-[#A8A298] text-xs leading-relaxed">{order.notes}</p>
          </div>
        )}
        <div className="col-span-2 text-[#A8A298]/40 text-xs text-center pt-1">
          {L.lastUpdate}: {formatDate(order.updatedAt)}
        </div>
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  const { siteName, logoUrl, logoEmoji } = useSiteBrand();

  /* detect language from localStorage */
  const [lang] = useState<keyof typeof LABELS>(() => {
    if (typeof window === 'undefined') return 'ar';
    const stored = localStorage.getItem('ff_lang') as keyof typeof LABELS;
    return stored && LABELS[stored] ? stored : 'ar';
  });
  const L = LABELS[lang];
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  const [query, setQuery]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [results, setResults]       = useState<TrackedOrder[] | null>(null);
  const [notFound, setNotFound]     = useState(false);
  const [error, setError]           = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = async () => {
    const q = query.trim();
    if (!q) { inputRef.current?.focus(); return; }
    setLoading(true); setNotFound(false); setError(''); setResults(null);
    try {
      const res  = await fetch(`/api/track?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!res.ok || data.error) { setError(data.error || 'error'); return; }
      if (!data.found || !data.orders?.length) { setNotFound(true); return; }
      setResults(data.orders);
    } catch { setError('network_error'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ direction: dir }} className="min-h-screen bg-[#0A0A0B]">

      {/* Navbar minimal */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#0A0A0B]/90 backdrop-blur border-b border-[#1F1F24] px-4 md:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          {logoUrl
            ? <img src={logoUrl} alt={siteName} className="w-8 h-8 rounded-lg object-contain" />
            : <span className="text-2xl">{logoEmoji}</span>}
          <span className="font-bold text-lg shimmer-text">{siteName}</span>
        </Link>
        <Link href="/" className="text-xs text-[#A8A298] hover:text-[#F5A623] transition-colors border border-[#1F1F24] rounded-lg px-3 py-1.5">
          ← {L.backHome}
        </Link>
      </header>

      <main className="pt-24 pb-20 px-4 md:px-8">
        <div className="max-w-xl mx-auto">

          {/* Hero */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F5A623]/20 to-[#FF6B2B]/20 border border-[#F5A623]/30 text-3xl mb-4 mx-auto">
              🔍
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-[#E8E4DE] mb-3">{L.title}</h1>
            <p className="text-[#A8A298] text-sm md:text-base leading-relaxed">{L.subtitle}</p>
          </div>

          {/* Search box */}
          <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-5 mb-6">
            <div className="flex gap-3">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder={L.placeholder}
                className="flex-1 bg-[#1A1A1F] border border-[#1F1F24] rounded-xl px-4 py-3 text-[#E8E4DE] placeholder-[#A8A298]/40 focus:outline-none focus:border-[#F5A623]/50 focus:ring-1 focus:ring-[#F5A623]/20 transition-all text-sm"
                dir="ltr"
              />
              <button
                onClick={handleSearch}
                disabled={loading || !query.trim()}
                className="px-5 py-3 rounded-xl font-bold text-sm text-[#0A0A0B] bg-gradient-to-r from-[#F5A623] to-[#FF6B2B] hover:opacity-90 disabled:opacity-50 transition-all shrink-0"
              >
                {loading ? (
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                ) : L.search}
              </button>
            </div>
          </div>

          {/* Not found */}
          {notFound && (
            <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-8 text-center mb-6">
              <div className="text-4xl mb-3">🔎</div>
              <p className="text-[#E8E4DE] font-semibold mb-2">{L.notFound}</p>
              <p className="text-[#A8A298] text-sm">{L.notFoundHint}</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-400/10 border border-red-400/20 rounded-2xl p-4 text-center text-red-400 text-sm mb-6">
              ⚠️ {error === 'network_error' ? 'خطأ في الاتصال، حاول مرة أخرى' : 'حدث خطأ ما'}
            </div>
          )}

          {/* Multiple results notice */}
          {results && results.length > 1 && (
            <div className="bg-[#F5A623]/10 border border-[#F5A623]/20 rounded-xl px-4 py-2.5 text-[#F5A623] text-xs mb-4 text-center">
              📋 {L.multipleResults}
            </div>
          )}

          {/* Results */}
          {results && (
            <div className="space-y-4">
              {results.map(order => (
                <OrderCard key={order.id} order={order} lang={lang} />
              ))}
            </div>
          )}

          {/* Help tip */}
          {!results && !notFound && !loading && (
            <div className="mt-6 bg-[#111114] border border-[#1F1F24] rounded-2xl p-5">
              <p className="text-[#A8A298]/60 text-xs text-center mb-3">💡 يمكنك البحث بـ</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: '🔖', label: lang === 'ar' ? 'رقم الطلب' : 'Order ID', ex: 'FF-1784820...' },
                  { icon: '🆔', label: lang === 'ar' ? 'معرف اللاعب' : 'Player ID', ex: '12345678' },
                ].map((item, i) => (
                  <div key={i} className="bg-[#0A0A0B] border border-[#1F1F24] rounded-xl p-3 text-center">
                    <div className="text-xl mb-1">{item.icon}</div>
                    <p className="text-[#E8E4DE] text-xs font-medium mb-1">{item.label}</p>
                    <p className="text-[#A8A298]/50 text-xs font-mono">{item.ex}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
