'use client';

import { useGeo } from './GeoProvider';

const SITE_COMMENTS = [
  {
    icon: '⚡', color: '#F5A623',
    title: { ar: 'تسليم فوري', en: 'Instant Delivery', fr: 'Livraison Instantanée', es: 'Entrega Instantánea', pt: 'Entrega Instantânea' },
    text: {
      ar: 'يتم إضافة الماسات لحسابك خلال دقائق قليلة بعد تأكيد الدفع. نعمل على مدار الساعة لضمان أسرع تسليم ممكن.',
      en: 'Diamonds are added to your account within minutes after payment confirmation. We work around the clock for the fastest delivery.',
      fr: 'Les diamants sont ajoutés à votre compte en quelques minutes après confirmation du paiement.',
      es: 'Los diamantes se agregan a tu cuenta en minutos tras la confirmación del pago.',
      pt: 'Os diamantes são adicionados à sua conta em poucos minutos após a confirmação do pagamento. Trabalhamos 24 horas para garantir a entrega mais rápida.',
    },
  },
  {
    icon: '🔒', color: '#22c55e',
    title: { ar: 'دفع آمن 100%', en: '100% Secure Payment', fr: 'Paiement 100% Sécurisé', es: 'Pago 100% Seguro', pt: 'Pagamento 100% Seguro' },
    text: {
      ar: 'جميع معاملاتنا المالية مشفرة ومحمية. ندعم الدفع بالبطاقة الائتمانية عبر بوابات دفع موثوقة ومعتمدة.',
      en: 'All our financial transactions are encrypted and protected. We support credit card payment through trusted and certified gateways.',
      fr: 'Toutes nos transactions sont chiffrées et protégées. Paiement par carte via des passerelles certifiées.',
      es: 'Todas nuestras transacciones están cifradas y protegidas. Aceptamos pagos con tarjeta a través de pasarelas certificadas.',
      pt: 'Todas as nossas transações são criptografadas e protegidas. Aceitamos pagamento com cartão por meio de gateways confiáveis e certificados.',
    },
  },
  {
    icon: '💎', color: '#60a5fa',
    title: { ar: 'أسعار تنافسية', en: 'Competitive Prices', fr: 'Prix Compétitifs', es: 'Precios Competitivos', pt: 'Preços Competitivos' },
    text: {
      ar: 'نقدم أفضل الأسعار في السوق على جميع باقات ماسات Free Fire. وفّر أكثر مع الباقات الكبيرة.',
      en: 'We offer the best prices on all Free Fire diamond packages. Save more with larger packages.',
      fr: 'Nous offrons les meilleurs prix sur tous les packs de diamants Free Fire. Économisez plus avec les grands packs.',
      es: 'Ofrecemos los mejores precios en todos los paquetes de diamantes de Free Fire. Ahorra más con los paquetes grandes.',
      pt: 'Oferecemos os melhores preços em todos os pacotes de diamantes do Free Fire. Economize mais com os pacotes maiores.',
    },
  },
  {
    icon: '🎧', color: '#a78bfa',
    title: { ar: 'دعم 24/7', en: '24/7 Support', fr: 'Support 24/7', es: 'Soporte 24/7', pt: 'Suporte 24/7' },
    text: {
      ar: 'فريق دعم العملاء متاح دائماً عبر الواتساب والبريد الإلكتروني. نحن هنا لحل أي مشكلة في أسرع وقت.',
      en: 'Customer support team is always available via WhatsApp and email. We are here to solve any issue as quickly as possible.',
      fr: "L'équipe support est toujours disponible via WhatsApp et email pour résoudre tout problème.",
      es: 'El equipo de soporte siempre está disponible por WhatsApp y correo electrónico.',
      pt: 'Nossa equipe de suporte está sempre disponível pelo WhatsApp e e-mail. Estamos aqui para resolver qualquer problema o mais rápido possível.',
    },
  },
];

const LABELS = {
  ar: { title: 'لماذا تختارنا؟', subtitle: 'نحن نقدم أفضل تجربة شحن لماسات Free Fire' },
  en: { title: 'Why Choose Us?', subtitle: 'We offer the best Free Fire diamond top-up experience' },
  fr: { title: 'Pourquoi nous choisir?', subtitle: 'Nous offrons la meilleure expérience de recharge Free Fire' },
  es: { title: '¿Por qué elegirnos?', subtitle: 'Ofrecemos la mejor experiencia de recarga de Free Fire' },
  pt: { title: 'Por que nos escolher?', subtitle: 'Oferecemos a melhor experiência de recarga de diamantes do Free Fire' },
};

export default function SiteComments() {
  const { language, dir } = useGeo();
  const L = LABELS[language] || LABELS.en;

  return (
    <section style={{ direction: dir }} className="px-4 md:px-8 py-16 bg-[#111114]/40">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-[#E8E4DE] mb-3">{L.title}</h2>
          <p className="text-[#A8A298]">{L.subtitle}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SITE_COMMENTS.map((item, i) => (
            <div key={i} className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-6 flex flex-col gap-4 transition-all group">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0" style={{ background: `${item.color}18`, border: `1px solid ${item.color}30` }}>
                {item.icon}
              </div>
              <h3 className="font-bold text-base" style={{ color: item.color }}>
                {(item.title as Record<string, string>)[language] || item.title.en}
              </h3>
              <p className="text-[#A8A298] text-sm leading-relaxed">
                {(item.text as Record<string, string>)[language] || item.text.en}
              </p>
              <div className="h-0.5 rounded-full mt-auto opacity-30 group-hover:opacity-60 transition-opacity" style={{ background: `linear-gradient(90deg, ${item.color}, transparent)` }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
