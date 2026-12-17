'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useGeo } from './GeoProvider';

// ── types ──────────────────────────────────────────────────────
type QA = { q: string; a: string };
type LangData = {
  badge: string; title: string; subtitle: string;
  viewAll: string; items: QA[];
};

// ── i18n data ──────────────────────────────────────────────────
const DATA: Record<string, LangData> = {
  ar: {
    badge: 'الأسئلة الشائعة',
    title: 'أسئلة يطرحها اللاعبون',
    subtitle: 'إجابات سريعة على أكثر الأسئلة شيوعاً',
    viewAll: 'عرض جميع الأسئلة',
    items: [
      {
        q: 'كيف أشحن ماسات Free Fire؟',
        a: 'اختر الباقة التي تريدها، أدخل Player ID الخاص بك، اختر طريقة الدفع وأتمم العملية. ستصل الماسات فوراً أو خلال بضع دقائق.',
      },
      {
        q: 'كم يستغرق وصول الماسات؟',
        a: 'الغالبية العظمى من الطلبات تُسلَّم فورياً بعد تأكيد الدفع (ثوانٍ إلى 5 دقائق). في حالات نادرة قد يصل وقت التسليم إلى 30 دقيقة.',
      },
      {
        q: 'هل تحتاجون إلى كلمة مرور حسابي؟',
        a: 'لا! نحتاج فقط إلى Player ID الخاص بك. لا نطلب أبداً كلمة مرور أو أي بيانات حساسة أخرى.',
      },
      {
        q: 'ما هي طرق الدفع المتاحة؟',
        a: 'نقبل بطاقات Visa, MasterCard, Amex، PayPal، Apple Pay، Google Pay، والمحافظ الإلكترونية المحلية حسب منطقتك.',
      },
      {
        q: 'ماذا لو لم تصل الماسات؟',
        a: 'إذا مرّ أكثر من 30 دقيقة دون استلام طلبك، تواصل معنا عبر واتساب أو تتبّع طلبك من صفحة تتبع الطلب.',
      },
      {
        q: 'هل يمكنني استرداد المبلغ؟',
        a: 'نقدم استرداداً كاملاً إذا لم تستلم الماسات خلال 24 ساعة. تواصل معنا عبر واتساب وسنحل المشكلة فوراً.',
      },
    ],
  },
  en: {
    badge: 'FAQ',
    title: 'Questions Players Ask',
    subtitle: 'Quick answers to the most common questions',
    viewAll: 'View All Questions',
    items: [
      {
        q: 'How do I top up Free Fire diamonds?',
        a: 'Pick your package, enter your Player ID, choose a payment method and complete checkout. Diamonds arrive instantly or within a few minutes.',
      },
      {
        q: 'How long does delivery take?',
        a: 'Most orders are delivered instantly after payment (seconds to 5 minutes). In rare cases it may take up to 30 minutes.',
      },
      {
        q: 'Do you need my account password?',
        a: 'No! We only need your Free Fire Player ID. We never ask for your password or any sensitive credentials.',
      },
      {
        q: 'What payment methods do you accept?',
        a: 'We accept Visa, MasterCard, Amex, PayPal, Apple Pay, Google Pay, and local digital wallets depending on your region.',
      },
      {
        q: "What if my diamonds haven't arrived?",
        a: 'If more than 30 minutes have passed, contact us via WhatsApp or track your order on the Track Order page.',
      },
      {
        q: 'Can I get a refund?',
        a: 'We offer a full refund if diamonds are not received within 24 hours. Contact us via WhatsApp and we\'ll resolve it immediately.',
      },
    ],
  },
  fr: {
    badge: 'FAQ',
    title: 'Questions des Joueurs',
    subtitle: 'Réponses rapides aux questions les plus courantes',
    viewAll: 'Voir toutes les questions',
    items: [
      {
        q: 'Comment recharger des diamants Free Fire ?',
        a: "Choisissez votre forfait, entrez votre Player ID, sélectionnez un moyen de paiement et finalisez l'achat. Les diamants arrivent instantanément.",
      },
      {
        q: 'Combien de temps dure la livraison ?',
        a: "La plupart des commandes sont livrées instantanément (quelques secondes à 5 minutes). Rarement jusqu'à 30 minutes.",
      },
      {
        q: 'Avez-vous besoin de mon mot de passe ?',
        a: 'Non ! Nous avons seulement besoin de votre Player ID. Nous ne demandons jamais votre mot de passe.',
      },
      {
        q: 'Quels moyens de paiement acceptez-vous ?',
        a: 'Visa, MasterCard, Amex, PayPal, Apple Pay, Google Pay et portefeuilles numériques locaux.',
      },
      {
        q: 'Que faire si les diamants ne sont pas arrivés ?',
        a: 'Contactez-nous via WhatsApp ou suivez votre commande sur la page de suivi.',
      },
      {
        q: 'Puis-je obtenir un remboursement ?',
        a: 'Oui, remboursement complet si les diamants ne sont pas reçus en 24 heures.',
      },
    ],
  },
  es: {
    badge: 'Preguntas',
    title: 'Preguntas de los Jugadores',
    subtitle: 'Respuestas rápidas a las preguntas más comunes',
    viewAll: 'Ver todas las preguntas',
    items: [
      {
        q: '¿Cómo recargo diamantes de Free Fire?',
        a: 'Elige tu paquete, ingresa tu Player ID, selecciona un método de pago y completa la compra. Los diamantes llegan instantáneamente.',
      },
      {
        q: '¿Cuánto tarda la entrega?',
        a: 'La mayoría de los pedidos se entregan instantáneamente (segundos a 5 minutos). En casos raros hasta 30 minutos.',
      },
      {
        q: '¿Necesitan mi contraseña?',
        a: '¡No! Solo necesitamos tu Player ID. Nunca pedimos tu contraseña.',
      },
      {
        q: '¿Qué métodos de pago aceptan?',
        a: 'Aceptamos Visa, MasterCard, Amex, PayPal, Apple Pay, Google Pay y billeteras digitales locales.',
      },
      {
        q: '¿Qué hago si no llegaron los diamantes?',
        a: 'Contáctanos por WhatsApp o rastrea tu pedido en la página de seguimiento.',
      },
      {
        q: '¿Puedo obtener un reembolso?',
        a: 'Ofrecemos reembolso completo si los diamantes no se reciben en 24 horas.',
      },
    ],
  },
  pt: {
    badge: 'Perguntas Frequentes',
    title: 'Perguntas dos Jogadores',
    subtitle: 'Respostas rápidas para as dúvidas mais comuns',
    viewAll: 'Ver todas as perguntas',
    items: [
      {
        q: 'Como faço para recarregar diamantes do Free Fire?',
        a: 'Escolha o seu pacote, informe o seu Player ID, selecione a forma de pagamento e finalize a compra. Os diamantes chegam na hora ou em poucos minutos.',
      },
      {
        q: 'Quanto tempo demora a entrega?',
        a: 'A maioria dos pedidos é entregue imediatamente após o pagamento (de segundos a 5 minutos). Em casos raros, pode levar até 30 minutos.',
      },
      {
        q: 'Vocês precisam da senha da minha conta?',
        a: 'Não! Precisamos apenas do seu Player ID do Free Fire. Nunca pedimos sua senha nem qualquer dado sensível.',
      },
      {
        q: 'Quais formas de pagamento vocês aceitam?',
        a: 'Aceitamos Visa, MasterCard, Amex, PayPal, Apple Pay, Google Pay e carteiras digitais locais, de acordo com a sua região.',
      },
      {
        q: 'E se os meus diamantes não chegarem?',
        a: 'Se já tiverem passado mais de 30 minutos, fale conosco pelo WhatsApp ou acompanhe o seu pedido na página Rastrear Pedido.',
      },
      {
        q: 'Posso pedir reembolso?',
        a: 'Oferecemos reembolso total se os diamantes não forem recebidos em até 24 horas. Fale conosco pelo WhatsApp e resolveremos na hora.',
      },
    ],
  },
};

// ── accordion item ─────────────────────────────────────────────
function Item({ qa, index }: { qa: QA; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border rounded-xl overflow-hidden transition-all duration-200 ${open ? 'border-[#F5A623]/40 bg-[#F5A623]/5' : 'border-[#1F1F24] bg-[#111114]'}`}>
      <button onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-start">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-[#F5A623]/50 shrink-0 tabular-nums">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className={`text-sm font-semibold leading-relaxed ${open ? 'text-[#F5A623]' : 'text-[#E8E4DE]'}`}>
            {qa.q}
          </span>
        </div>
        <span className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center border transition-all ${open ? 'bg-[#F5A623] border-[#F5A623] text-[#0A0A0B]' : 'bg-[#1A1A1F] border-[#1F1F24] text-[#A8A298]'}`}>
          <svg className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? 'rotate-45' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="px-5 pb-4 ps-14">
          <p className="text-sm text-[#A8A298] leading-relaxed">{qa.a}</p>
        </div>
      )}
    </div>
  );
}

// ── main export ────────────────────────────────────────────────
export default function HomeFAQ() {
  const { language, dir } = useGeo();
  const L = DATA[language] ?? DATA['en'];
  if (!L) return null;

  return (
    <section style={{ direction: dir }} className="py-16 px-4 md:px-8 bg-[#0A0A0B]">
      <div className="max-w-3xl mx-auto">
        {/* header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-[#F5A623]/10 border border-[#F5A623]/30 rounded-full px-4 py-1.5 mb-5">
            <span className="text-[#F5A623] text-sm">❓</span>
            <span className="text-[#F5A623] text-sm font-medium">{L.badge}</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-[#E8E4DE] mb-3">{L.title}</h2>
          <p className="text-[#A8A298]">{L.subtitle}</p>
        </div>

        {/* accordion */}
        <div className="space-y-2.5 mb-8">
          {L.items.map((qa, i) => <Item key={i} qa={qa} index={i} />)}
        </div>

        {/* view all link */}
        <div className="text-center">
          <Link href="/faq"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#F5A623]/30 hover:border-[#F5A623] text-[#F5A623] text-sm font-semibold transition-all hover:bg-[#F5A623]/10">
            {L.viewAll}
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
