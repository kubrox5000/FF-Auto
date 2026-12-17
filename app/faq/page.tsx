'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useGeo } from '@/components/GeoProvider';

const FAQ_CONTENT = {
  ar: {
    title: 'الأسئلة الشائعة',
    subtitle: 'كل ما تحتاج معرفته حول شحن ماسات Free Fire',
    badge: 'مركز المساعدة',
    categories: [
      {
        icon: '💎',
        title: 'الطلبات والشحن',
        questions: [
          {
            q: 'كيف أشحن ماسات Free Fire؟',
            a: 'الأمر بسيط جداً! اختر الباقة التي تريدها، أدخل Player ID الخاص بك، اختر طريقة الدفع، وأتمم عملية الدفع. ستصل الماسات إلى حسابك فوراً أو خلال بضع دقائق.',
          },
          {
            q: 'كم يستغرق وصول الماسات؟',
            a: 'الغالبية العظمى من الطلبات تُسلَّم فورياً بعد تأكيد الدفع (خلال ثوانٍ إلى 5 دقائق). في حالات نادرة قد يصل وقت التسليم إلى 30 دقيقة.',
          },
          {
            q: 'ماذا أفعل إذا لم تصل الماسات؟',
            a: 'إذا مرّ أكثر من 30 دقيقة ولم تستلم طلبك، يمكنك تتبع طلبك عبر صفحة "تتبع الطلب" باستخدام رقم الطلب، أو التواصل مع فريق الدعم عبر واتساب.',
          },
          {
            q: 'هل أحتاج إلى كلمة مرور الحساب؟',
            a: 'لا! نحن نحتاج فقط إلى Player ID الخاص بك في لعبة Free Fire. لا نطلب أبداً كلمة مرور حسابك أو أي بيانات حساسة أخرى.',
          },
        ],
      },
      {
        icon: '💳',
        title: 'الدفع والأسعار',
        questions: [
          {
            q: 'ما هي طرق الدفع المتاحة؟',
            a: 'نقبل مجموعة واسعة من طرق الدفع: بطاقات الائتمان والخصم (Visa, MasterCard, Amex)، PayPal، Apple Pay، Google Pay، والمحافظ الإلكترونية المحلية حسب منطقتك.',
          },
          {
            q: 'هل الأسعار تشمل جميع الرسوم؟',
            a: 'نعم، الأسعار المعروضة شاملة لكل الرسوم. لا توجد رسوم خفية أو مفاجآت عند الدفع.',
          },
          {
            q: 'هل يمكنني الحصول على فاتورة؟',
            a: 'بعد إتمام الطلب بنجاح، سيُرسل إليك بريد إلكتروني يتضمن تفاصيل الطلب. يمكنك أيضاً تتبع طلبك عبر صفحة تتبع الطلب.',
          },
          {
            q: 'هل الدفع آمن؟',
            a: 'نعم تماماً! جميع المدفوعات مشفرة بأعلى معايير الأمان (SSL/TLS). لا نحتفظ ببيانات بطاقتك الائتمانية على خوادمنا.',
          },
        ],
      },
      {
        icon: '🔄',
        title: 'الاسترداد والإلغاء',
        questions: [
          {
            q: 'هل يمكنني إلغاء طلبي؟',
            a: 'بسبب الطبيعة الرقمية للمنتج وسرعة التسليم، لا يمكن إلغاء الطلبات بعد تأكيد الدفع. لذا تأكد من صحة Player ID قبل الشراء.',
          },
          {
            q: 'ما هي سياسة الاسترداد؟',
            a: 'نقدم استرداداً كاملاً في حالة عدم استلام الماسات بعد 24 ساعة من الشراء. إذا واجهت مشكلة، تواصل معنا عبر واتساب وسنحلها فوراً.',
          },
          {
            q: 'ماذا لو أدخلت Player ID خاطئاً؟',
            a: 'من المهم جداً التحقق من Player ID قبل الإرسال. في حال الخطأ، تواصل معنا فوراً عبر واتساب قبل معالجة الطلب وسنبذل قصارى جهدنا للمساعدة.',
          },
        ],
      },
      {
        icon: '🔒',
        title: 'الأمان والخصوصية',
        questions: [
          {
            q: 'كيف تحمون بياناتي الشخصية؟',
            a: 'نحن نأخذ خصوصيتك على محمل الجد. نجمع فقط البيانات الضرورية لإتمام طلبك ولا نشاركها مع أطراف ثالثة. جميع البيانات مشفرة ومحمية.',
          },
          {
            q: 'هل موقعكم موثوق؟',
            a: 'نعم، خدمنا أكثر من 50,000 عميل بنجاح. نحن متجر معتمد ونحرص دائماً على تقديم خدمة موثوقة وآمنة. يمكنك الاطلاع على تقييمات عملائنا في الصفحة الرئيسية.',
          },
        ],
      },
    ],
    contactCta: {
      title: 'لم تجد إجابة لسؤالك؟',
      subtitle: 'فريق الدعم متاح 24/7 للمساعدة',
      whatsapp: 'تواصل عبر واتساب',
      trackOrder: 'تتبع طلبك',
    },
  },
  en: {
    title: 'Frequently Asked Questions',
    subtitle: 'Everything you need to know about topping up Free Fire diamonds',
    badge: 'Help Center',
    categories: [
      {
        icon: '💎',
        title: 'Orders & Delivery',
        questions: [
          {
            q: 'How do I top up Free Fire diamonds?',
            a: "It's super simple! Choose your desired package, enter your Player ID, select a payment method, and complete the payment. Diamonds will be delivered to your account instantly or within a few minutes.",
          },
          {
            q: 'How long does delivery take?',
            a: 'The vast majority of orders are delivered instantly after payment confirmation (within seconds to 5 minutes). In rare cases, delivery may take up to 30 minutes.',
          },
          {
            q: "What should I do if my diamonds haven't arrived?",
            a: 'If more than 30 minutes have passed and you haven\'t received your order, you can track it on the "Track Order" page using your order number, or contact our support team via WhatsApp.',
          },
          {
            q: 'Do you need my account password?',
            a: 'No! We only need your Free Fire Player ID. We never ask for your account password or any other sensitive credentials.',
          },
        ],
      },
      {
        icon: '💳',
        title: 'Payments & Pricing',
        questions: [
          {
            q: 'What payment methods are accepted?',
            a: 'We accept a wide range of payment methods: credit and debit cards (Visa, MasterCard, Amex), PayPal, Apple Pay, Google Pay, and local digital wallets depending on your region.',
          },
          {
            q: 'Are prices all-inclusive?',
            a: 'Yes, all displayed prices include every fee. There are no hidden charges or surprises at checkout.',
          },
          {
            q: 'Can I get a receipt?',
            a: 'After your order is successfully completed, you will receive an email with your order details. You can also track your order on the Track Order page.',
          },
          {
            q: 'Is the payment secure?',
            a: 'Absolutely! All payments are encrypted with the highest security standards (SSL/TLS). We never store your credit card data on our servers.',
          },
        ],
      },
      {
        icon: '🔄',
        title: 'Refunds & Cancellations',
        questions: [
          {
            q: 'Can I cancel my order?',
            a: 'Due to the digital nature of the product and instant delivery, orders cannot be cancelled after payment is confirmed. Please double-check your Player ID before purchasing.',
          },
          {
            q: 'What is your refund policy?',
            a: "We offer a full refund if diamonds are not received within 24 hours of purchase. If you experience an issue, contact us via WhatsApp and we'll resolve it immediately.",
          },
          {
            q: 'What if I entered the wrong Player ID?',
            a: "It's very important to verify your Player ID before submitting. If you made an error, contact us immediately via WhatsApp before the order is processed and we'll do our best to help.",
          },
        ],
      },
      {
        icon: '🔒',
        title: 'Security & Privacy',
        questions: [
          {
            q: 'How do you protect my personal data?',
            a: 'We take your privacy very seriously. We only collect data necessary to complete your order and never share it with third parties. All data is encrypted and protected.',
          },
          {
            q: 'Is your site trustworthy?',
            a: 'Yes, we have successfully served over 50,000 customers. We are a trusted store and always strive to provide reliable and secure service. You can check our customer reviews on the homepage.',
          },
        ],
      },
    ],
    contactCta: {
      title: "Didn't find an answer?",
      subtitle: 'Our support team is available 24/7 to help',
      whatsapp: 'Chat on WhatsApp',
      trackOrder: 'Track Your Order',
    },
  },
  fr: {
    title: 'Questions Fréquentes',
    subtitle: 'Tout ce que vous devez savoir sur la recharge de diamants Free Fire',
    badge: 'Centre d\'aide',
    categories: [
      {
        icon: '💎',
        title: 'Commandes & Livraison',
        questions: [
          {
            q: 'Comment recharger des diamants Free Fire ?',
            a: "C'est très simple ! Choisissez votre forfait, entrez votre Player ID, sélectionnez un moyen de paiement et finalisez l'achat. Les diamants seront livrés instantanément.",
          },
          {
            q: 'Combien de temps prend la livraison ?',
            a: 'La grande majorité des commandes sont livrées instantanément (en quelques secondes à 5 minutes). Dans de rares cas, la livraison peut prendre jusqu\'à 30 minutes.',
          },
          {
            q: 'Que faire si mes diamants ne sont pas arrivés ?',
            a: 'Si plus de 30 minutes se sont écoulées, suivez votre commande via la page "Suivre commande" ou contactez notre support via WhatsApp.',
          },
          {
            q: 'Avez-vous besoin de mon mot de passe ?',
            a: 'Non ! Nous avons seulement besoin de votre Player ID. Nous ne demandons jamais votre mot de passe.',
          },
        ],
      },
      {
        icon: '💳',
        title: 'Paiements & Prix',
        questions: [
          {
            q: 'Quels moyens de paiement acceptez-vous ?',
            a: 'Nous acceptons les cartes Visa, MasterCard, Amex, PayPal, Apple Pay, Google Pay et les portefeuilles numériques locaux.',
          },
          {
            q: 'Les prix sont-ils tout compris ?',
            a: 'Oui, tous les prix affichés incluent toutes les taxes. Aucun frais caché.',
          },
          {
            q: 'Le paiement est-il sécurisé ?',
            a: 'Absolument ! Tous les paiements sont chiffrés avec les normes de sécurité les plus élevées (SSL/TLS).',
          },
        ],
      },
      {
        icon: '🔄',
        title: 'Remboursements',
        questions: [
          {
            q: 'Puis-je annuler ma commande ?',
            a: 'En raison de la nature numérique du produit, les commandes ne peuvent pas être annulées après confirmation du paiement.',
          },
          {
            q: 'Quelle est votre politique de remboursement ?',
            a: 'Nous offrons un remboursement complet si les diamants ne sont pas reçus dans les 24 heures. Contactez-nous via WhatsApp.',
          },
        ],
      },
    ],
    contactCta: {
      title: 'Vous n\'avez pas trouvé de réponse ?',
      subtitle: 'Notre équipe est disponible 24h/24 et 7j/7',
      whatsapp: 'Contacter via WhatsApp',
      trackOrder: 'Suivre ma commande',
    },
  },
  es: {
    title: 'Preguntas Frecuentes',
    subtitle: 'Todo lo que necesitas saber sobre recargar diamantes de Free Fire',
    badge: 'Centro de ayuda',
    categories: [
      {
        icon: '💎',
        title: 'Pedidos y Entrega',
        questions: [
          {
            q: '¿Cómo recargo diamantes de Free Fire?',
            a: '¡Es muy sencillo! Elige tu paquete, ingresa tu Player ID, selecciona un método de pago y completa la compra. Los diamantes se entregarán de forma instantánea.',
          },
          {
            q: '¿Cuánto tiempo tarda la entrega?',
            a: 'La gran mayoría de los pedidos se entregan instantáneamente (en segundos a 5 minutos). En casos raros puede tardar hasta 30 minutos.',
          },
          {
            q: '¿Necesitan mi contraseña?',
            a: '¡No! Solo necesitamos tu Player ID. Nunca pedimos tu contraseña.',
          },
        ],
      },
      {
        icon: '💳',
        title: 'Pagos y Precios',
        questions: [
          {
            q: '¿Qué métodos de pago aceptan?',
            a: 'Aceptamos Visa, MasterCard, Amex, PayPal, Apple Pay, Google Pay y billeteras digitales locales.',
          },
          {
            q: '¿Los precios incluyen todos los cargos?',
            a: 'Sí, todos los precios mostrados incluyen todos los cargos. Sin cargos ocultos.',
          },
        ],
      },
      {
        icon: '🔄',
        title: 'Reembolsos',
        questions: [
          {
            q: '¿Puedo cancelar mi pedido?',
            a: 'Debido a la naturaleza digital del producto, los pedidos no se pueden cancelar tras confirmar el pago.',
          },
          {
            q: '¿Cuál es la política de reembolso?',
            a: 'Ofrecemos reembolso completo si los diamantes no se reciben en 24 horas. Contáctanos por WhatsApp.',
          },
        ],
      },
    ],
    contactCta: {
      title: '¿No encontraste respuesta?',
      subtitle: 'Nuestro equipo está disponible 24/7',
      whatsapp: 'Chatear en WhatsApp',
      trackOrder: 'Rastrear pedido',
    },
  },
};

function AccordionItem({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border rounded-xl overflow-hidden transition-all duration-200 ${open ? 'border-[#F5A623]/40 bg-[#F5A623]/5' : 'border-[#1F1F24] bg-[#111114]'}`}>
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-start"
      >
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-[#F5A623]/60 shrink-0">{String(index + 1).padStart(2, '0')}</span>
          <span className={`text-sm font-semibold leading-relaxed ${open ? 'text-[#F5A623]' : 'text-[#E8E4DE]'}`}>{q}</span>
        </div>
        <span className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center border transition-all ${open ? 'bg-[#F5A623] border-[#F5A623] text-[#0A0A0B]' : 'bg-[#1A1A1F] border-[#1F1F24] text-[#A8A298]'}`}>
          <svg className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? 'rotate-45' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="px-5 pb-4 ps-14">
          <p className="text-sm text-[#A8A298] leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  );
}

export default function FAQPage() {
  const { t, language, dir } = useGeo();
  const L = FAQ_CONTENT[language] ?? FAQ_CONTENT.en;

  return (
    <div style={{ direction: dir }} className="min-h-screen bg-[#0A0A0B]">
      <Navbar />
      <main className="pt-24 pb-20 px-4 md:px-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-[#F5A623]/10 border border-[#F5A623]/30 rounded-full px-4 py-1.5 mb-5">
              <span className="text-[#F5A623] text-sm">❓</span>
              <span className="text-[#F5A623] text-sm font-medium">{L.badge}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-[#E8E4DE] mb-4">{L.title}</h1>
            <p className="text-[#A8A298] text-lg max-w-xl mx-auto">{L.subtitle}</p>
          </div>

          {/* Categories */}
          <div className="space-y-10">
            {L.categories.map((cat, ci) => (
              <div key={ci}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl">{cat.icon}</span>
                  <h2 className="text-lg font-bold text-[#E8E4DE]">{cat.title}</h2>
                  <div className="flex-1 h-px bg-[#1F1F24]" />
                </div>
                <div className="space-y-2.5">
                  {cat.questions.map((item, qi) => (
                    <AccordionItem key={qi} q={item.q} a={item.a} index={qi} />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-14 bg-gradient-to-br from-[#111114] to-[#1A1A1F] border border-[#F5A623]/20 rounded-2xl p-8 text-center">
            <div className="text-3xl mb-3">💬</div>
            <h3 className="text-xl font-bold text-[#E8E4DE] mb-2">{L.contactCta.title}</h3>
            <p className="text-[#A8A298] text-sm mb-6">{L.contactCta.subtitle}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href="/track-order"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-[#1F1F24] hover:border-[#F5A623]/40 text-[#A8A298] hover:text-[#E8E4DE] text-sm font-semibold transition-all"
              >
                🔍 {L.contactCta.trackOrder}
              </a>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
