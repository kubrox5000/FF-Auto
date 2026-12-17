'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useGeo } from './GeoProvider';
import { useSiteBrand } from '@/hooks/useSiteBrand';
import { SITE_CONFIG } from '@/lib/config';

const FOOTER_LABELS = {
  ar: {
    tagline: 'المتجر الأول لشحن Free Fire في المنطقة',
    description: 'نحن نوفر أسرع وأأمن طريقة لشحن ماسات Free Fire بأسعار تنافسية. تسليم فوري عبر Player ID، دفع آمن ومشفر، ودعم على مدار الساعة.',
    contactTitle: 'تواصل معنا', linksTitle: 'روابط مهمة', whatsapp: 'تواصل عبر واتساب',
    email: 'البريد الإلكتروني', phone: 'الهاتف', address: 'العنوان', rights: 'جميع الحقوق محفوظة',
    links: [
      { label: 'الرئيسية', href: '/' }, { label: 'كيف يعمل الموقع؟', href: '/#how-it-works' },
      { label: '🔍 تتبع طلبك', href: '/track-order' },
      { label: '❓ الأسئلة الشائعة', href: '/faq' },
      { label: '📬 تواصل معنا', href: '/contact' },
      { label: 'سياسة الخصوصية', href: '/policies#privacy' }, { label: 'شروط الاستخدام', href: '/policies#terms' },
      { label: 'سياسة الاسترداد', href: '/policies#refund' }, { label: 'سياسة التسليم', href: '/policies#delivery' },
    ],
    securePayment: 'جميع المدفوعات آمنة ومشفرة',
  },
  en: {
    tagline: '#1 Free Fire Diamond Store in the Region',
    description: 'We provide the fastest and safest way to top up Free Fire diamonds at competitive prices. Instant delivery via Player ID, secure encrypted payments, and 24/7 support.',
    contactTitle: 'Contact Us', linksTitle: 'Quick Links', whatsapp: 'Chat on WhatsApp',
    email: 'Email', phone: 'Phone', address: 'Address', rights: 'All rights reserved',
    links: [
      { label: 'Home', href: '/' }, { label: 'How it works', href: '/#how-it-works' },
      { label: '🔍 Track Order', href: '/track-order' },
      { label: '❓ FAQ', href: '/faq' },
      { label: '📬 Contact Us', href: '/contact' },
      { label: 'Privacy Policy', href: '/policies#privacy' }, { label: 'Terms of Use', href: '/policies#terms' },
      { label: 'Refund Policy', href: '/policies#refund' }, { label: 'Delivery Policy', href: '/policies#delivery' },
    ],
    securePayment: 'All payments are secure and encrypted',
  },
  fr: {
    tagline: 'Boutique #1 de diamants Free Fire dans la région',
    description: 'Nous offrons le moyen le plus rapide et le plus sûr de recharger des diamants Free Fire à des prix compétitifs.',
    contactTitle: 'Contactez-nous', linksTitle: 'Liens Rapides', whatsapp: 'Discuter sur WhatsApp',
    email: 'Email', phone: 'Téléphone', address: 'Adresse', rights: 'Tous droits réservés',
    links: [
      { label: 'Accueil', href: '/' }, { label: 'Comment ça marche', href: '/#how-it-works' },
      { label: '🔍 Suivre commande', href: '/track-order' },
      { label: '❓ FAQ', href: '/faq' },
      { label: '📬 Contactez-nous', href: '/contact' },
      { label: 'Politique de Confidentialité', href: '/policies#privacy' }, { label: "Conditions d'Utilisation", href: '/policies#terms' },
      { label: 'Politique de Remboursement', href: '/policies#refund' }, { label: 'Politique de Livraison', href: '/policies#delivery' },
    ],
    securePayment: 'Tous les paiements sont sécurisés et chiffrés',
  },
  es: {
    tagline: 'Tienda #1 de diamantes Free Fire en la región',
    description: 'Ofrecemos la forma más rápida y segura de recargar diamantes Free Fire a precios competitivos.',
    contactTitle: 'Contáctanos', linksTitle: 'Enlaces Rápidos', whatsapp: 'Chatear en WhatsApp',
    email: 'Correo', phone: 'Teléfono', address: 'Dirección', rights: 'Todos los derechos reservados',
    links: [
      { label: 'Inicio', href: '/' }, { label: 'Cómo funciona', href: '/#how-it-works' },
      { label: '🔍 Rastrear pedido', href: '/track-order' },
      { label: '❓ Preguntas frecuentes', href: '/faq' },
      { label: '📬 Contáctanos', href: '/contact' },
      { label: 'Política de Privacidad', href: '/policies#privacy' }, { label: 'Términos de Uso', href: '/policies#terms' },
      { label: 'Política de Reembolso', href: '/policies#refund' }, { label: 'Política de Entrega', href: '/policies#delivery' },
    ],
    securePayment: 'Todos los pagos son seguros y cifrados',
  },
  pt: {
    tagline: 'Loja nº 1 de diamantes Free Fire na região',
    description: 'Oferecemos a forma mais rápida e segura de recarregar diamantes Free Fire com preços competitivos. Entrega instantânea pelo Player ID, pagamentos seguros e criptografados e suporte 24/7.',
    contactTitle: 'Fale Conosco', linksTitle: 'Links Rápidos', whatsapp: 'Conversar no WhatsApp',
    email: 'E-mail', phone: 'Telefone', address: 'Endereço', rights: 'Todos os direitos reservados',
    links: [
      { label: 'Início', href: '/' }, { label: 'Como funciona', href: '/#how-it-works' },
      { label: '🔍 Rastrear pedido', href: '/track-order' },
      { label: '❓ Perguntas frequentes', href: '/faq' },
      { label: '📬 Fale conosco', href: '/contact' },
      { label: 'Política de Privacidade', href: '/policies#privacy' }, { label: 'Termos de Uso', href: '/policies#terms' },
      { label: 'Política de Reembolso', href: '/policies#refund' }, { label: 'Política de Entrega', href: '/policies#delivery' },
    ],
    securePayment: 'Todos os pagamentos são seguros e criptografados',
  },
};

export default function Footer() {
  const { language, dir } = useGeo();
  const { siteName, logoUrl, logoEmoji, copyrightText, whatsapp, phone, email, address, workingHours, facebookUrl, instagramUrl } = useSiteBrand();
  const L = FOOTER_LABELS[language] || FOOTER_LABELS.en;
  const waLink = `https://wa.me/${whatsapp}`;
  // Admin-set hours are shown as-is; the built-in default is localized
  const hoursText = workingHours === SITE_CONFIG.workingHours.en
    ? (SITE_CONFIG.workingHours as Record<string, string>)[language] ?? workingHours
    : workingHours;

  return (
    <footer style={{ direction: dir }} className="border-t border-[#1F1F24] bg-[#0A0A0B]">
      <div className="px-4 md:px-8 py-10">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              {logoUrl ? (
                <Image src={logoUrl} alt={siteName} width={32} height={32} className="w-8 h-8 rounded-lg object-contain" />
              ) : (
                <span className="text-2xl diamond-float">{logoEmoji}</span>
              )}
              <span className="font-bold text-xl shimmer-text">{siteName}</span>
            </div>
            <p className="text-[#A8A298] text-sm leading-relaxed">{L.tagline}</p>
            <p className="text-[#A8A298]/70 text-sm leading-relaxed">{L.description}</p>
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[#25D366]/10 border border-[#25D366]/30 hover:bg-[#25D366]/20 text-[#25D366] px-4 py-2.5 rounded-xl text-sm font-semibold transition-all">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              {L.whatsapp}
            </a>

            {/* Social media icons */}
            {(facebookUrl || instagramUrl) && (
              <div className="flex items-center gap-3 pt-1">
                {facebookUrl && (
                  <a href={facebookUrl} target="_blank" rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-[#1877F2]/10 border border-[#1877F2]/30 hover:bg-[#1877F2]/20 flex items-center justify-center transition-all group"
                    aria-label="Facebook">
                    <svg className="w-4 h-4 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </a>
                )}
                {instagramUrl && (
                  <a href={instagramUrl} target="_blank" rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-[#E1306C]/10 border border-[#E1306C]/30 hover:bg-[#E1306C]/20 flex items-center justify-center transition-all group"
                    aria-label="Instagram">
                    <svg className="w-4 h-4 text-[#E1306C]" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#E8E4DE] uppercase tracking-wider">{L.contactTitle}</h3>
            {/* Company name */}
            <div className="flex items-center gap-2 pb-1">
              {logoUrl ? (
                <img src={logoUrl} alt={siteName} className="w-6 h-6 rounded object-contain" />
              ) : (
                <span className="text-lg">{logoEmoji}</span>
              )}
              <span className="font-bold text-[#E8E4DE] text-sm">{siteName}</span>
            </div>
            <div className="space-y-3">
              {phone && (
                <a href={`tel:${phone}`} className="flex items-start gap-3 text-sm text-[#A8A298] hover:text-[#F5A623] transition-colors group">
                  <div className="w-8 h-8 rounded-lg bg-[#1A1A1F] border border-[#1F1F24] flex items-center justify-center shrink-0 group-hover:border-[#F5A623]/30 transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  </div>
                  <div><div className="text-xs text-[#A8A298]/60 mb-0.5">{L.phone}</div><span dir="ltr">{phone}</span></div>
                </a>
              )}
              {email && (
                <a href={`mailto:${email}`} className="flex items-start gap-3 text-sm text-[#A8A298] hover:text-[#F5A623] transition-colors group">
                  <div className="w-8 h-8 rounded-lg bg-[#1A1A1F] border border-[#1F1F24] flex items-center justify-center shrink-0 group-hover:border-[#F5A623]/30 transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  </div>
                  <div><div className="text-xs text-[#A8A298]/60 mb-0.5">{L.email}</div><span dir="ltr">{email}</span></div>
                </a>
              )}
              {address && (
                <div className="flex items-start gap-3 text-sm text-[#A8A298]">
                  <div className="w-8 h-8 rounded-lg bg-[#1A1A1F] border border-[#1F1F24] flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  </div>
                  <div><div className="text-xs text-[#A8A298]/60 mb-0.5">{L.address}</div><span dir="ltr">{address}</span></div>
                </div>
              )}
              {workingHours && (
                <div className="flex items-start gap-3 text-sm text-[#A8A298]">
                  <div className="w-8 h-8 rounded-lg bg-[#1A1A1F] border border-[#1F1F24] flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <span dir="ltr">{hoursText}</span>
                </div>
              )}
            </div>
          </div>

          {/* Links */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#E8E4DE] uppercase tracking-wider">{L.linksTitle}</h3>
            <ul className="space-y-2.5">
              {L.links.map((link, i) => (
                <li key={i}>
                  <Link href={link.href} className="text-sm text-[#A8A298] hover:text-[#F5A623] transition-colors flex items-center gap-2 group">
                    <span className="text-[#F5A623]/40 group-hover:text-[#F5A623] transition-colors">›</span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-[#1F1F24] px-4 md:px-8 py-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs text-[#A8A298]/50">
            {copyrightText || `© ${new Date().getFullYear()} ${siteName}. ${L.rights}`}
          </span>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {[['VISA','#1A1F71'],['MC','linear-gradient(135deg,#EB001B,#F79E1B)'],['AMEX','#007BC1'],['PayPal','#003087']].map(([label, bg]) => (
              <div key={label} className="flex items-center justify-center h-7 px-3 rounded-lg font-bold text-xs text-white" style={{ background: bg }}>{label}</div>
            ))}
            <div className="flex items-center justify-center h-7 px-2.5 rounded-lg gap-1 font-semibold text-xs" style={{ background: '#000', color: '#fff' }}>🍎 Pay</div>
            <div className="flex items-center justify-center h-7 px-2.5 rounded-lg font-semibold text-xs border" style={{ background: '#fff', color: '#1a1a1a', borderColor: '#2a2a2f' }}>G Pay</div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#A8A298]/50">
            <svg className="w-3.5 h-3.5 text-green-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
            {L.securePayment}
          </div>
        </div>
      </div>
    </footer>
  );
}
