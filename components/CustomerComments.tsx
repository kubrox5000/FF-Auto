'use client';

import { useState, useEffect, useRef } from 'react';
import { useGeo } from './GeoProvider';

const REVIEWS = [
  { name: { ar: 'أحمد رضا', en: 'Ahmed Rida', fr: 'Ahmed Rida', es: 'Ahmed Rida', pt: 'Ahmed Rida' }, country: { ar: 'الجزائر', en: 'Algeria', fr: 'Algérie', es: 'Argelia', pt: 'Argélia' }, flag: '🇩🇿', initials: 'AR', color: '#E8643A', rating: 5, date: { ar: '١٠ يناير ٢٠٢٥', en: 'Jan 10, 2025', fr: '10 jan. 2025', es: '10 ene. 2025', pt: '10 jan. 2025' }, text: { ar: 'خدمة ممتازة جداً! شحنت 1060 ماسة ووصلت خلال دقيقتين فقط. السعر منافس والموقع سهل الاستخدام. سأتعامل معهم دائماً 🔥', en: 'Excellent service! Bought 1060 diamonds and they arrived in just 2 minutes. Great price and easy to use. Will always shop here 🔥', fr: 'Service excellent ! Diamants arrivés en 2 minutes. Prix compétitif 🔥', es: '¡Excelente servicio! Compré 1060 diamantes y llegaron en solo 2 minutos 🔥', pt: 'Serviço excelente! Comprei 1060 diamantes e chegaram em apenas 2 minutos. Preço ótimo e site fácil de usar. Sempre vou comprar aqui 🔥' }, diamonds: 1060 },
  { name: { ar: 'ياسمين بلال', en: 'Yasmine Bilal', fr: 'Yasmine Bilal', es: 'Yasmine Bilal', pt: 'Yasmine Bilal' }, country: { ar: 'المغرب', en: 'Morocco', fr: 'Maroc', es: 'Marruecos', pt: 'Marrocos' }, flag: '🇲🇦', initials: 'YB', color: '#3A8FE8', rating: 5, date: { ar: '١٥ يناير ٢٠٢٥', en: 'Jan 15, 2025', fr: '15 jan. 2025', es: '15 ene. 2025', pt: '15 jan. 2025' }, text: { ar: 'أول مرة أتعامل مع هذا الموقع وكانت تجربة رائعة. الدفع آمن والتسليم فوري. نصحت كل أصدقائي به 💎', en: 'First time using this site and it was wonderful. Safe payment and instant delivery. Recommended to all my friends 💎', fr: 'Première fois ici, expérience merveilleuse. Livraison instantanée 💎', es: 'Primera vez en este sitio y fue maravilloso. Pago seguro 💎', pt: 'Primeira vez usando este site e foi maravilhoso. Pagamento seguro e entrega imediata. Recomendei para todos os meus amigos 💎' }, diamonds: 520 },
  { name: { ar: 'كريم منصور', en: 'Karim Mansour', fr: 'Karim Mansour', es: 'Karim Mansour', pt: 'Karim Mansour' }, country: { ar: 'تونس', en: 'Tunisia', fr: 'Tunisie', es: 'Túnez', pt: 'Tunísia' }, flag: '🇹🇳', initials: 'KM', color: '#3AE87A', rating: 5, date: { ar: '٢٠ يناير ٢٠٢٥', en: 'Jan 20, 2025', fr: '20 jan. 2025', es: '20 ene. 2025', pt: '20 jan. 2025' }, text: { ar: 'الموقع الأفضل لشحن Free Fire في المنطقة. الأسعار معقولة جداً وخدمة العملاء سريعة الرد على الواتساب 👌', en: 'Best Free Fire top-up site in the region. Very reasonable prices and fast WhatsApp support 👌', fr: 'Meilleur site Free Fire. Prix très raisonnables et service client rapide 👌', es: 'El mejor sitio de recarga. Precios muy razonables y soporte rápido 👌', pt: 'O melhor site de recarga de Free Fire da região. Preços muito justos e suporte rápido no WhatsApp 👌' }, diamonds: 2180 },
  { name: { ar: 'سارة الأمين', en: 'Sara Al-Amin', fr: 'Sara Al-Amin', es: 'Sara Al-Amin', pt: 'Sara Al-Amin' }, country: { ar: 'مصر', en: 'Egypt', fr: 'Égypte', es: 'Egipto', pt: 'Egito' }, flag: '🇪🇬', initials: 'SA', color: '#9B3AE8', rating: 5, date: { ar: '٢٥ يناير ٢٠٢٥', en: 'Jan 25, 2025', fr: '25 jan. 2025', es: '25 ene. 2025', pt: '25 jan. 2025' }, text: { ar: 'تعاملت معهم أكثر من 10 مرات ولم يخيبوا أملي أبداً. تسليم سريع جداً وأسعار تنافسية ✅', en: 'Used them more than 10 times and never disappointed. Very fast delivery and competitive prices ✅', fr: 'Utilisé plus de 10 fois sans jamais être déçue ✅', es: 'Los he usado más de 10 veces y nunca me han decepcionado ✅', pt: 'Já comprei mais de 10 vezes e nunca me decepcionei. Entrega muito rápida e preços competitivos ✅' }, diamonds: 310 },
  { name: { ar: 'عمر الشريف', en: 'Omar Al-Sharif', fr: 'Omar Al-Sharif', es: 'Omar Al-Sharif', pt: 'Omar Al-Sharif' }, country: { ar: 'السعودية', en: 'Saudi Arabia', fr: 'Arabie Saoudite', es: 'Arabia Saudita', pt: 'Arábia Saudita' }, flag: '🇸🇦', initials: 'OS', color: '#E8A83A', rating: 5, date: { ar: '١ فبراير ٢٠٢٥', en: 'Feb 1, 2025', fr: '1 fév. 2025', es: '1 feb. 2025', pt: '1 fev. 2025' }, text: { ar: 'اشتريت 5600 ماسة وكانت العملية كلها سلسة جداً. الدفع بالبطاقة آمن والماسات وصلت فوراً 🙏', en: 'Bought 5600 diamonds, the whole process was very smooth. Card payment secure 🙏', fr: 'Acheté 5600 diamants, tout était très fluide. Paiement sécurisé 🙏', es: 'Compré 5600 diamantes, todo el proceso fue muy fluido 🙏', pt: 'Comprei 5600 diamantes e todo o processo foi muito tranquilo. Pagamento com cartão seguro 🙏' }, diamonds: 5600 },
  { name: { ar: 'لينا حسن', en: 'Lina Hassan', fr: 'Lina Hassan', es: 'Lina Hassan', pt: 'Lina Hassan' }, country: { ar: 'الإمارات', en: 'UAE', fr: 'Émirats', es: 'Emiratos', pt: 'Emirados' }, flag: '🇦🇪', initials: 'LH', color: '#E83A6E', rating: 5, date: { ar: '٥ فبراير ٢٠٢٥', en: 'Feb 5, 2025', fr: '5 fév. 2025', es: '5 feb. 2025', pt: '5 fev. 2025' }, text: { ar: 'سهولة في الشراء، أمان في الدفع، وسرعة في التسليم. هذا كل ما يحتاجه اللاعب! 💯', en: 'Easy to buy, secure payment, fast delivery. Everything a gamer needs! 💯', fr: 'Facile à acheter, paiement sécurisé, livraison rapide 💯', es: 'Fácil de comprar, pago seguro, entrega rápida 💯', pt: 'Fácil de comprar, pagamento seguro e entrega rápida. Tudo que um gamer precisa! 💯' }, diamonds: 100 },
];

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(i => (
        <svg key={i} className={`w-4 h-4 ${i <= count ? 'text-[#F5A623]' : 'text-[#2a2a2f]'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      ))}
    </div>
  );
}

const LABELS = {
  ar: { title: 'ماذا يقول عملاؤنا', subtitle: 'آراء حقيقية من لاعبين تعاملوا معنا', diamonds: 'ماسة', verified: 'عميل موثّق ✓' },
  en: { title: 'What Our Customers Say', subtitle: 'Real feedback from gamers who shopped with us', diamonds: 'Diamonds', verified: 'Verified Customer ✓' },
  fr: { title: 'Ce que disent nos clients', subtitle: 'Vrais retours de joueurs qui ont acheté chez nous', diamonds: 'Diamants', verified: 'Client Vérifié ✓' },
  es: { title: 'Lo que dicen nuestros clientes', subtitle: 'Opiniones reales de jugadores que compraron con nosotros', diamonds: 'Diamantes', verified: 'Comprador Verificado ✓' },
  pt: { title: 'O que nossos clientes dizem', subtitle: 'Opiniões reais de jogadores que compraram com a gente', diamonds: 'Diamantes', verified: 'Cliente Verificado ✓' },
};

export default function CustomerComments() {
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
    timerRef.current = setInterval(() => goTo(current + 1), 5000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  const visible = [0, 1, 2].map(i => REVIEWS[(current + i) % total]);
  const tr = (obj: Record<string, string>) => obj[language] || obj.en;

  return (
    <section style={{ direction: dir }} className="px-4 md:px-8 py-14 bg-[#0d0d0f]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-[#E8E4DE] mb-3">{L.title}</h2>
          <p className="text-[#A8A298] text-sm">{L.subtitle}</p>
        </div>
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-5 transition-opacity duration-200 ${animating ? 'opacity-0' : 'opacity-100'}`}>
          {visible.map((r, pos) => (
            <div key={pos} className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-5 flex flex-col gap-4 hover:border-[#F5A623]/25 transition-all">
              <div className="flex items-center justify-between">
                <Stars count={r.rating} />
                <span className="text-[#A8A298]/50 text-xs">{tr(r.date)}</span>
              </div>
              <p className="text-[#A8A298] text-sm leading-relaxed flex-1">&ldquo;{tr(r.text)}&rdquo;</p>
              <div className="inline-flex items-center gap-1.5 bg-[#F5A623]/10 border border-[#F5A623]/20 rounded-lg px-2.5 py-1 w-fit">
                <span>💎</span>
                <span className="text-[#F5A623] font-semibold text-xs">{r.diamonds.toLocaleString('en-US')} {L.diamonds}</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#1F1F24]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: r.color }}>{r.initials}</div>
                  <div>
                    <div className="text-[#E8E4DE] text-sm font-semibold leading-tight">{tr(r.name)}</div>
                    <div className="text-[#A8A298] text-xs">{r.flag} {tr(r.country)}</div>
                  </div>
                </div>
                <span className="text-[#F5A623]/70 text-xs">{L.verified}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center gap-4 mt-8">
          <button onClick={() => goTo(current - 1)} className="w-10 h-10 rounded-full bg-[#111114] border border-[#1F1F24] flex items-center justify-center text-[#A8A298] hover:text-[#F5A623] hover:border-[#F5A623]/40 transition-all text-lg">{dir === 'rtl' ? '›' : '‹'}</button>
          <div className="flex gap-2">
            {REVIEWS.map((_, i) => <button key={i} onClick={() => goTo(i)} className="rounded-full transition-all" style={{ width: i === current ? 24 : 8, height: 8, background: i === current ? '#F5A623' : '#1F1F24' }} />)}
          </div>
          <button onClick={() => goTo(current + 1)} className="w-10 h-10 rounded-full bg-[#111114] border border-[#1F1F24] flex items-center justify-center text-[#A8A298] hover:text-[#F5A623] hover:border-[#F5A623]/40 transition-all text-lg">{dir === 'rtl' ? '‹' : '›'}</button>
        </div>
      </div>
    </section>
  );
}
