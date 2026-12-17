'use client';

import Link from 'next/link';
import { useGeo } from '@/components/GeoProvider';
import { SITE_CONFIG } from '@/lib/config';

const POLICIES = {
  ar: {
    title: 'سياسات الموقع',
    sections: [
      { id: 'privacy', title: '🔒 سياسة الخصوصية', content: ['نحن نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية.', 'يتم جمع المعلومات (الاسم، البريد الإلكتروني، رقم الهاتف) لأغراض معالجة الطلبات فقط.', 'لا نشارك بياناتك مع أطراف ثالثة إلا ما يتعلق بمعالجة المدفوعات.', 'يتم حذف بياناتك بعد 90 يوماً من آخر معاملة.', 'لديك الحق في طلب حذف بياناتك في أي وقت عبر التواصل معنا.'] },
      { id: 'terms', title: '📋 شروط الاستخدام', content: ['باستخدام موقعنا فإنك توافق على هذه الشروط بالكامل.', 'يجب أن يكون عمرك 13 سنة أو أكثر لاستخدام الخدمة.', 'أنت مسؤول عن صحة معلومات حسابك في Free Fire.', 'نحن غير مسؤولين عن أي خسارة تنتج عن إدخال معلومات خاطئة.', 'يحق لنا رفض أو إلغاء أي طلب في حال اشتباه بنشاط احتيالي.', 'الأسعار قابلة للتغيير دون إشعار مسبق.'] },
      { id: 'refund', title: '💰 سياسة الاسترداد', content: ['بمجرد إضافة الماسات لحسابك لا يمكن إلغاء الطلب أو الاسترداد.', 'في حال حدوث خطأ تقني من جانبنا يحق لك المطالبة بالاسترداد خلال 24 ساعة.', 'لطلب الاسترداد تواصل معنا عبر البريد الإلكتروني مع إرفاق رقم الطلب.', 'تتم معالجة طلبات الاسترداد خلال 3-7 أيام عمل.'] },
      { id: 'delivery', title: '⚡ سياسة التسليم', content: ['يتم تسليم الماسات فور تأكيد الدفع في أغلب الأحيان.', 'قد يستغرق التسليم حتى 30 دقيقة في أوقات الذروة.', 'في حال عدم وصول الماسات خلال ساعة تواصل معنا فوراً.', 'نعمل 7 أيام في الأسبوع لضمان أسرع خدمة ممكنة.'] },
    ],
  },
  en: {
    title: 'Site Policies',
    sections: [
      { id: 'privacy', title: '🔒 Privacy Policy', content: ['We respect your privacy and are committed to protecting your personal data.', 'Information (name, email, phone) is collected only for order processing purposes.', 'We do not share your data with third parties except for payment processing.', 'Your data is deleted after 90 days from your last transaction.', 'You have the right to request deletion of your data at any time by contacting us.'] },
      { id: 'terms', title: '📋 Terms of Use', content: ['By using our site you agree to these terms in full.', 'You must be 13 years or older to use the service.', 'You are responsible for the accuracy of your Free Fire account information.', 'We are not responsible for any loss resulting from incorrect information.', 'We reserve the right to reject or cancel any order in case of suspected fraud.', 'Prices are subject to change without prior notice.'] },
      { id: 'refund', title: '💰 Refund Policy', content: ['Once diamonds are added to your account, orders cannot be cancelled or refunded.', 'In case of a technical error on our part, you may request a refund within 24 hours.', 'To request a refund, contact us via email with your order number.', 'Refund requests are processed within 3-7 business days.'] },
      { id: 'delivery', title: '⚡ Delivery Policy', content: ['Diamonds are delivered immediately after payment confirmation in most cases.', 'Delivery may take up to 30 minutes during peak hours.', 'If diamonds do not arrive within an hour, contact us immediately.', 'We operate 7 days a week to ensure the fastest possible service.'] },
    ],
  },
  fr: {
    title: 'Politiques du Site',
    sections: [
      { id: 'privacy', title: '🔒 Politique de Confidentialité', content: ['Nous respectons votre vie privée et nous engageons à protéger vos données.', 'Les informations sont collectées uniquement pour le traitement des commandes.', 'Nous ne partageons pas vos données avec des tiers sauf pour le traitement des paiements.', 'Vos données sont supprimées après 90 jours de votre dernière transaction.', 'Vous avez le droit de demander la suppression de vos données à tout moment.'] },
      { id: 'terms', title: "📋 Conditions d'Utilisation", content: ['En utilisant notre site, vous acceptez ces conditions dans leur intégralité.', 'Vous devez avoir 13 ans ou plus pour utiliser le service.', "Vous êtes responsable de l'exactitude de vos informations Free Fire.", "Nous ne sommes pas responsables des pertes résultant d'informations incorrectes.", 'Nous nous réservons le droit de rejeter ou annuler toute commande suspecte.', 'Les prix sont susceptibles de changer sans préavis.'] },
      { id: 'refund', title: '💰 Politique de Remboursement', content: ['Une fois les diamants ajoutés à votre compte, les commandes ne peuvent être annulées.', "En cas d'erreur technique de notre part, vous pouvez demander un remboursement sous 24h.", 'Pour demander un remboursement, contactez-nous par email avec votre numéro de commande.', 'Les demandes de remboursement sont traitées sous 3 à 7 jours ouvrables.'] },
      { id: 'delivery', title: '⚡ Politique de Livraison', content: ['Les diamants sont livrés immédiatement après confirmation du paiement.', "La livraison peut prendre jusqu'à 30 minutes aux heures de pointe.", "Si les diamants n'arrivent pas dans l'heure, contactez-nous immédiatement.", 'Nous opérons 7 jours sur 7 pour assurer le service le plus rapide possible.'] },
    ],
  },
};

function PoliciesContent() {
  const { language, dir } = useGeo();
  const P = (POLICIES as Record<string, typeof POLICIES.en>)[language] || POLICIES.en;
  const cfg = SITE_CONFIG;

  return (
    <div style={{ direction: dir }} className="min-h-screen bg-[#0A0A0B]">
      <div className="hero-bg pt-24 pb-10 px-4 md:px-8 text-center border-b border-[#1F1F24]">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-[#E8E4DE] mb-3">{P.title}</h1>
          <p className="text-[#A8A298]">
            {language === 'ar' ? `${cfg.name} — آخر تحديث: يناير 2025` :
             language === 'fr' ? `${cfg.name} — Dernière mise à jour: Janvier 2025` :
             `${cfg.name} — Last updated: January 2025`}
          </p>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-12 space-y-8">
        <div className="flex flex-wrap gap-2">
          {P.sections.map(s => (
            <a key={s.id} href={`#${s.id}`} className="px-3 py-1.5 text-xs rounded-full bg-[#1A1A1F] border border-[#1F1F24] text-[#A8A298] hover:text-[#F5A623] hover:border-[#F5A623]/30 transition-all">
              {s.title}
            </a>
          ))}
        </div>
        {P.sections.map(section => (
          <div key={section.id} id={section.id} className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-6 scroll-mt-20">
            <h2 className="text-lg font-bold text-[#E8E4DE] mb-4">{section.title}</h2>
            <ul className="space-y-3">
              {section.content.map((item, i) => (
                <li key={i} className="flex gap-3 text-sm text-[#A8A298] leading-relaxed">
                  <span className="text-[#F5A623] mt-0.5 shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="text-center pt-4">
          <Link href="/" className="inline-flex items-center gap-2 btn-gold px-6 py-3 rounded-xl font-bold text-sm">
            💎 {language === 'ar' ? 'العودة للرئيسية' : language === 'fr' ? "Retour à l'accueil" : 'Back to Home'}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PoliciesPage() {
  return <PoliciesContent />;
}
