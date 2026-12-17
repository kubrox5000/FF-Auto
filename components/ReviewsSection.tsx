'use client';

import { useState, useEffect, useRef } from 'react';
import { useGeo } from './GeoProvider';

const REVIEWS = [
  { name: { ar: 'أحمد رضا', en: 'Ahmed Rida', fr: 'Ahmed Rida', es: 'Ahmed Rida', pt: 'Ahmed Rida' }, country: { ar: 'الجزائر', en: 'Algeria', fr: 'Algérie', es: 'Argelia', pt: 'Argélia' }, flag: '🇩🇿', initials: 'AR', color: '#E8643A', rating: 5, date: { ar: '١٠ يناير ٢٠٢٥', en: 'Jan 10, 2025', fr: '10 jan. 2025', es: '10 ene. 2025', pt: '10 jan. 2025' }, title: { ar: 'خدمة ممتازة وتسليم فوري!', en: 'Excellent service & instant delivery!', fr: 'Service excellent et livraison instantanée !', es: '¡Excelente servicio y entrega instantánea!', pt: 'Serviço excelente e entrega imediata!' }, text: { ar: 'شحنت 1060 ماسة ووصلت خلال دقيقتين فقط. السعر منافس والموقع سهل الاستخدام. سأتعامل معهم دائماً 🔥', en: 'Bought 1060 diamonds and they arrived in just 2 minutes. Great price and easy to use. Will always shop here 🔥', fr: "J'ai acheté 1060 diamants, arrivés en 2 minutes. Prix compétitif et site facile à utiliser 🔥", es: 'Compré 1060 diamantes y llegaron en solo 2 minutos. Gran precio y fácil de usar 🔥', pt: 'Comprei 1060 diamantes e chegaram em apenas 2 minutos. Preço ótimo e site fácil de usar. Sempre vou comprar aqui 🔥' }, diamonds: 1060, verified: true },
  { name: { ar: 'ياسمين بلال', en: 'Yasmine Bilal', fr: 'Yasmine Bilal', es: 'Yasmine Bilal', pt: 'Yasmine Bilal' }, country: { ar: 'المغرب', en: 'Morocco', fr: 'Maroc', es: 'Marruecos', pt: 'Marrocos' }, flag: '🇲🇦', initials: 'YB', color: '#3A8FE8', rating: 5, date: { ar: '١٥ يناير ٢٠٢٥', en: 'Jan 15, 2025', fr: '15 jan. 2025', es: '15 ene. 2025', pt: '15 jan. 2025' }, title: { ar: 'تجربة رائعة من البداية!', en: 'Amazing experience from start!', fr: 'Expérience incroyable dès le début !', es: '¡Experiencia increíble desde el principio!', pt: 'Experiência incrível desde o início!' }, text: { ar: 'أول مرة أتعامل مع هذا الموقع وكانت تجربة رائعة. الدفع آمن والتسليم فوري. نصحت كل أصدقائي به 💎', en: 'First time using this site and it was wonderful. Safe payment and instant delivery. Recommended to all my friends 💎', fr: 'Première fois sur ce site, expérience merveilleuse. Recommandé à tous mes amis 💎', es: 'Primera vez en este sitio y fue maravilloso. Recomendado a todos mis amigos 💎', pt: 'Primeira vez usando este site e foi maravilhoso. Pagamento seguro e entrega imediata. Recomendei para todos os meus amigos 💎' }, diamonds: 520, verified: true },
  { name: { ar: 'كريم منصور', en: 'Karim Mansour', fr: 'Karim Mansour', es: 'Karim Mansour', pt: 'Karim Mansour' }, country: { ar: 'تونس', en: 'Tunisia', fr: 'Tunisie', es: 'Túnez', pt: 'Tunísia' }, flag: '🇹🇳', initials: 'KM', color: '#3AE87A', rating: 5, date: { ar: '٢٠ يناير ٢٠٢٥', en: 'Jan 20, 2025', fr: '20 jan. 2025', es: '20 ene. 2025', pt: '20 jan. 2025' }, title: { ar: 'أفضل موقع في المنطقة!', en: 'Best site in the region!', fr: 'Meilleur site de la région !', es: '¡El mejor sitio de la región!', pt: 'O melhor site da região!' }, text: { ar: 'الموقع الأفضل لشحن Free Fire. الأسعار معقولة جداً وخدمة العملاء سريعة الرد على الواتساب 👌', en: 'Best Free Fire top-up site. Very reasonable prices and customer service responds quickly on WhatsApp 👌', fr: 'Meilleur site Free Fire. Prix très raisonnables et service client rapide sur WhatsApp 👌', es: 'El mejor sitio de recarga de Free Fire. Precios muy razonables y atención al cliente rápida 👌', pt: 'O melhor site de recarga de Free Fire. Preços muito justos e o atendimento responde rápido no WhatsApp 👌' }, diamonds: 2180, verified: true },
  { name: { ar: 'سارة الأمين', en: 'Sara Al-Amin', fr: 'Sara Al-Amin', es: 'Sara Al-Amin', pt: 'Sara Al-Amin' }, country: { ar: 'مصر', en: 'Egypt', fr: 'Égypte', es: 'Egipto', pt: 'Egito' }, flag: '🇪🇬', initials: 'SA', color: '#9B3AE8', rating: 5, date: { ar: '٢٥ يناير ٢٠٢٥', en: 'Jan 25, 2025', fr: '25 jan. 2025', es: '25 ene. 2025', pt: '25 jan. 2025' }, title: { ar: 'موثوق 100% — تعاملت معهم 10 مرات', en: '100% Trustworthy — used them 10 times', fr: '100% Fiable — utilisé 10 fois', es: '100% Confiable — los he usado 10 veces', pt: '100% Confiável — já comprei 10 vezes' }, text: { ar: 'تعاملت معهم أكثر من 10 مرات ولم يخيبوا أملي أبداً. تسليم سريع جداً وأسعار تنافسية ✅', en: 'Used them more than 10 times and never disappointed. Very fast delivery and competitive prices ✅', fr: 'Utilisé plus de 10 fois sans jamais être déçue. Livraison très rapide ✅', es: 'Los he usado más de 10 veces y nunca me han decepcionado ✅', pt: 'Já comprei mais de 10 vezes e nunca me decepcionei. Entrega muito rápida e preços competitivos ✅' }, diamonds: 310, verified: true },
  { name: { ar: 'عمر الشريف', en: 'Omar Al-Sharif', fr: 'Omar Al-Sharif', es: 'Omar Al-Sharif', pt: 'Omar Al-Sharif' }, country: { ar: 'السعودية', en: 'Saudi Arabia', fr: 'Arabie Saoudite', es: 'Arabia Saudita', pt: 'Arábia Saudita' }, flag: '🇸🇦', initials: 'OS', color: '#E8A83A', rating: 5, date: { ar: '١ فبراير ٢٠٢٥', en: 'Feb 1, 2025', fr: '1 fév. 2025', es: '1 feb. 2025', pt: '1 fev. 2025' }, title: { ar: 'عملية سلسة جداً من البداية للنهاية', en: 'Very smooth process start to finish', fr: 'Processus très fluide du début à la fin', es: 'Proceso muy fluido de principio a fin', pt: 'Processo muito tranquilo do início ao fim' }, text: { ar: 'اشتريت 5600 ماسة وكانت العملية كلها سلسة جداً. الدفع بالبطاقة آمن والماسات وصلت فوراً 🙏', en: 'Bought 5600 diamonds, the whole process was very smooth. Card payment was secure and diamonds arrived instantly 🙏', fr: 'Acheté 5600 diamants, tout était très fluide. Paiement sécurisé 🙏', es: 'Compré 5600 diamantes, todo el proceso fue muy fluido 🙏', pt: 'Comprei 5600 diamantes e todo o processo foi muito tranquilo. O pagamento com cartão foi seguro e os diamantes chegaram na hora 🙏' }, diamonds: 5600, verified: true },
  { name: { ar: 'لينا حسن', en: 'Lina Hassan', fr: 'Lina Hassan', es: 'Lina Hassan', pt: 'Lina Hassan' }, country: { ar: 'الإمارات', en: 'UAE', fr: 'Émirats', es: 'Emiratos', pt: 'Emirados' }, flag: '🇦🇪', initials: 'LH', color: '#E83A6E', rating: 5, date: { ar: '٥ فبراير ٢٠٢٥', en: 'Feb 5, 2025', fr: '5 fév. 2025', es: '5 feb. 2025', pt: '5 fev. 2025' }, title: { ar: 'سهل، آمن، سريع — أنصح به الجميع!', en: 'Easy, secure, fast — recommend to all!', fr: 'Facile, sécurisé, rapide — je recommande !', es: 'Fácil, seguro, rápido — ¡lo recomiendo!', pt: 'Fácil, seguro, rápido — recomendo a todos!' }, text: { ar: 'سهولة في الشراء، أمان في الدفع، وسرعة في التسليم. هذا كل ما يحتاجه اللاعب! 💯', en: 'Easy to buy, secure payment, fast delivery. Everything a gamer needs! 💯', fr: 'Facile à acheter, paiement sécurisé, livraison rapide 💯', es: 'Fácil de comprar, pago seguro, entrega rápida 💯', pt: 'Fácil de comprar, pagamento seguro e entrega rápida. Tudo que um gamer precisa! 💯' }, diamonds: 100, verified: true },
];

function TpStar({ filled }: { filled: boolean }) {
  return <svg viewBox="0 0 24 24" className="w-5 h-5" fill={filled ? '#00B67A' : '#dce0e0'}><path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01z" /></svg>;
}

function TpStars({ count }: { count: number }) {
  return <div className="flex gap-0.5">{[1,2,3,4,5].map(i => <TpStar key={i} filled={i <= count} />)}</div>;
}

function TrustpilotLogo() {
  return (
    <div className="flex items-center gap-1.5">
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="#00B67A"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01z" /></svg>
      <span className="font-bold text-white text-sm tracking-tight">Trustpilot</span>
    </div>
  );
}

const LABELS = {
  ar: { title: 'آراء عملائنا', subtitle: 'تقييمات حقيقية من لاعبين حول العالم', rating: 'ممتاز', reviews: 'تقييم', verified: 'مشتري موثّق', basedOn: 'بناءً على', poweredBy: 'مدعوم بـ' },
  en: { title: 'Customer Reviews', subtitle: 'Real reviews from gamers around the world', rating: 'Excellent', reviews: 'reviews', verified: 'Verified Buyer', basedOn: 'Based on', poweredBy: 'Powered by' },
  fr: { title: 'Avis de nos clients', subtitle: 'Vrais avis de joueurs du monde entier', rating: 'Excellent', reviews: 'avis', verified: 'Acheteur vérifié', basedOn: 'Basé sur', poweredBy: 'Propulsé par' },
  es: { title: 'Reseñas de Clientes', subtitle: 'Reseñas reales de jugadores de todo el mundo', rating: 'Excelente', reviews: 'reseñas', verified: 'Comprador Verificado', basedOn: 'Basado en', poweredBy: 'Impulsado por' },
  pt: { title: 'Avaliações de Clientes', subtitle: 'Avaliações reais de jogadores do mundo todo', rating: 'Excelente', reviews: 'avaliações', verified: 'Comprador Verificado', basedOn: 'Com base em', poweredBy: 'Fornecido por' },
};

export default function ReviewsSection() {
  const { language, dir } = useGeo();
  const L = LABELS[language] || LABELS.en;
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const total = REVIEWS.length;

  const goTo = (idx: number) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => { setCurrent((idx + total) % total); setAnimating(false); }, 220);
  };

  useEffect(() => {
    timerRef.current = setInterval(() => goTo(current + 1), 5500);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  const visible = [0, 1, 2].map(i => REVIEWS[(current + i) % total]);
  const tr = (obj: Record<string, string>) => obj[language] || obj.en;

  return (
    <section style={{ direction: dir }} className="py-14 px-4 md:px-8 bg-[#0A0A0B]">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-[#E8E4DE] mb-2">{L.title}</h2>
            <p className="text-[#A8A298] text-sm">{L.subtitle}</p>
          </div>
          <div className="flex items-center gap-4 bg-[#111114] border border-[#1F1F24] rounded-2xl px-5 py-4 shrink-0">
            <div className="text-center">
              <div className="text-4xl font-black text-white mb-1">4.9</div>
              <TpStars count={5} />
              <div className="text-[#00B67A] text-xs font-semibold mt-1">{L.rating}</div>
            </div>
            <div className="w-px h-12 bg-[#1F1F24]" />
            <div className="text-center">
              <div className="text-sm text-[#A8A298] mb-1">{L.basedOn}</div>
              <div className="text-xl font-bold text-white">2,400+</div>
              <div className="text-xs text-[#A8A298]">{L.reviews}</div>
              <div className="mt-2"><TrustpilotLogo /></div>
            </div>
          </div>
        </div>
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 transition-opacity duration-200 ${animating ? 'opacity-0' : 'opacity-100'}`}>
          {visible.map((r, pos) => (
            <div key={pos} className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-5 flex flex-col gap-4 hover:border-[#00B67A]/30 transition-all">
              <div className="flex items-center justify-between">
                <TpStars count={r.rating} />
                <span className="text-[#A8A298]/60 text-xs">{tr(r.date)}</span>
              </div>
              <h3 className="text-[#E8E4DE] font-bold text-sm leading-snug">{tr(r.title)}</h3>
              <p className="text-[#A8A298] text-sm leading-relaxed flex-1">{tr(r.text)}</p>
              <div className="inline-flex items-center gap-1.5 bg-[#F5A623]/10 border border-[#F5A623]/20 rounded-lg px-2.5 py-1 w-fit">
                <span className="text-sm">💎</span>
                <span className="text-[#F5A623] font-semibold text-xs">{r.diamonds.toLocaleString('en-US')}</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#1F1F24]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: r.color }}>{r.initials}</div>
                  <div>
                    <div className="text-[#E8E4DE] text-sm font-medium leading-tight">{tr(r.name)}</div>
                    <div className="text-[#A8A298] text-xs">{r.flag} {tr(r.country)}</div>
                  </div>
                </div>
                {r.verified && (
                  <div className="flex items-center gap-1 text-[#00B67A] text-xs font-medium">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                    {L.verified}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center gap-4 mt-8">
          <button onClick={() => goTo(current - 1)} className="w-10 h-10 rounded-full bg-[#111114] border border-[#1F1F24] flex items-center justify-center text-[#A8A298] hover:text-[#00B67A] hover:border-[#00B67A]/40 transition-all text-lg">{dir === 'rtl' ? '›' : '‹'}</button>
          <div className="flex gap-2">
            {REVIEWS.map((_, i) => <button key={i} onClick={() => goTo(i)} className="rounded-full transition-all" style={{ width: i === current ? 24 : 8, height: 8, background: i === current ? '#00B67A' : '#1F1F24' }} />)}
          </div>
          <button onClick={() => goTo(current + 1)} className="w-10 h-10 rounded-full bg-[#111114] border border-[#1F1F24] flex items-center justify-center text-[#A8A298] hover:text-[#00B67A] hover:border-[#00B67A]/40 transition-all text-lg">{dir === 'rtl' ? '‹' : '›'}</button>
        </div>
        <div className="flex items-center justify-center gap-2 mt-6 text-xs text-[#A8A298]/50">
          <span>{L.poweredBy}</span>
          <TrustpilotLogo />
        </div>
      </div>
    </section>
  );
}
