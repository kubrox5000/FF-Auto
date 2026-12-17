'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useGeo } from '@/components/GeoProvider';
import { SITE_CONFIG } from '@/lib/config';

// ── i18n labels ──────────────────────────────────────────────
const LABELS = {} as Record<string, ReturnType<typeof makeLang>>;

function makeLang(
  badge: string, title: string, subtitle: string,
  formTitle: string, nameLabel: string, namePh: string,
  emailLabel: string, emailPh: string,
  subjectLabel: string, subjectPh: string,
  msgLabel: string, msgPh: string,
  sendBtn: string, sending: string, successMsg: string,
  infoTitle: string, hoursLabel: string,
  whatsappLabel: string, emailContact: string,
) {
  return {
    badge, title, subtitle, formTitle,
    nameLabel, namePh, emailLabel, emailPh,
    subjectLabel, subjectPh, msgLabel, msgPh,
    sendBtn, sending, successMsg,
    infoTitle, hoursLabel, whatsappLabel, emailContact,
  };
}

LABELS['ar'] = makeLang(
  'تواصل معنا', 'نحن هنا لمساعدتك', 'فريق الدعم متاح على مدار الساعة للرد على استفساراتك',
  'أرسل رسالة', 'الاسم الكامل', 'أدخل اسمك',
  'البريد الإلكتروني', 'example@email.com',
  'الموضوع', 'موضوع رسالتك',
  'رسالتك', 'اكتب رسالتك هنا...',
  'إرسال الرسالة', 'جاري الإرسال...', '✅ تم إرسال رسالتك بنجاح! سنرد عليك قريباً.',
  'معلومات التواصل', 'ساعات العمل',
  'تواصل عبر واتساب', 'البريد الإلكتروني',
);
LABELS['en'] = makeLang(
  'Contact Us', 'We\'re here to help', 'Our support team is available 24/7 to answer your questions',
  'Send a Message', 'Full Name', 'Enter your name',
  'Email Address', 'example@email.com',
  'Subject', 'Message subject',
  'Your Message', 'Write your message here...',
  'Send Message', 'Sending...', '✅ Your message was sent successfully! We\'ll get back to you soon.',
  'Contact Information', 'Working Hours',
  'Chat on WhatsApp', 'Email',
);
LABELS['fr'] = makeLang(
  'Contactez-nous', 'Nous sommes là pour vous aider', 'Notre équipe est disponible 24h/24 pour répondre à vos questions',
  'Envoyer un message', 'Nom complet', 'Entrez votre nom',
  'Adresse e-mail', 'exemple@email.com',
  'Sujet', 'Sujet du message',
  'Votre message', 'Écrivez votre message ici...',
  'Envoyer', 'Envoi en cours...', '✅ Votre message a été envoyé avec succès ! Nous vous répondrons bientôt.',
  'Informations de contact', 'Heures de travail',
  'Discuter sur WhatsApp', 'E-mail',
);
LABELS['es'] = makeLang(
  'Contáctanos', 'Estamos aquí para ayudarte', 'Nuestro equipo está disponible 24/7 para responder tus preguntas',
  'Enviar mensaje', 'Nombre completo', 'Ingresa tu nombre',
  'Correo electrónico', 'ejemplo@email.com',
  'Asunto', 'Asunto del mensaje',
  'Tu mensaje', 'Escribe tu mensaje aquí...',
  'Enviar mensaje', 'Enviando...', '✅ ¡Tu mensaje fue enviado con éxito! Te responderemos pronto.',
  'Información de contacto', 'Horario de trabajo',
  'Chatear en WhatsApp', 'Correo',
);
LABELS['pt'] = makeLang(
  'Fale Conosco', 'Estamos aqui para ajudar', 'Nossa equipe de suporte está disponível 24/7 para responder às suas dúvidas',
  'Enviar mensagem', 'Nome completo', 'Digite seu nome',
  'E-mail', 'exemplo@email.com',
  'Assunto', 'Assunto da mensagem',
  'Sua mensagem', 'Escreva sua mensagem aqui...',
  'Enviar mensagem', 'Enviando...', '✅ Sua mensagem foi enviada com sucesso! Responderemos em breve.',
  'Informações de contato', 'Horário de atendimento',
  'Conversar no WhatsApp', 'E-mail',
);
export default function ContactPage() {
  const { language, dir } = useGeo();
  const L = LABELS[language] ?? LABELS['en'];

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    await new Promise(r => setTimeout(r, 1200));
    setStatus('sent');
  };

  if (!L) return null;

  return (
    <div style={{ direction: dir }} className="min-h-screen bg-[#0A0A0B]">
      <Navbar />
      <main className="pt-24 pb-20 px-4 md:px-8">
        <div className="max-w-5xl mx-auto">
          <PageHeader L={L} />
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mt-12">
            <ContactForm L={L} form={form} setForm={setForm} status={status} onSubmit={handleSubmit} />
            <ContactInfo L={L} language={language} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

// ── sub-components (filled in next Edit) ─────────────────────
function PageHeader({ L }: { L: ReturnType<typeof makeLang> }) {
  return (
    <div className="text-center">
      <div className="inline-flex items-center gap-2 bg-[#F5A623]/10 border border-[#F5A623]/30 rounded-full px-4 py-1.5 mb-5">
        <span className="text-[#F5A623] text-sm">📬</span>
        <span className="text-[#F5A623] text-sm font-medium">{L.badge}</span>
      </div>
      <h1 className="text-4xl md:text-5xl font-bold text-[#E8E4DE] mb-4">{L.title}</h1>
      <p className="text-[#A8A298] text-lg max-w-xl mx-auto">{L.subtitle}</p>
    </div>
  );
}

function ContactForm({
  L, form, setForm, status, onSubmit,
}: {
  L: ReturnType<typeof makeLang>;
  form: { name: string; email: string; subject: string; message: string };
  setForm: React.Dispatch<React.SetStateAction<typeof form>>;
  status: 'idle' | 'sending' | 'sent';
  onSubmit: (e: React.FormEvent) => void;
}) {
  const inputCls = 'w-full bg-[#111114] border border-[#1F1F24] rounded-xl px-4 py-3 text-sm text-[#E8E4DE] placeholder-[#A8A298]/50 focus:outline-none focus:border-[#F5A623]/60 focus:bg-[#F5A623]/5 transition-all';
  return (
    <div className="lg:col-span-3 bg-[#111114] border border-[#1F1F24] rounded-2xl p-6 md:p-8">
      <h2 className="text-lg font-bold text-[#E8E4DE] mb-6">{L.formTitle}</h2>
      {status === 'sent' ? (
        <div className="flex flex-col items-center justify-center py-12 text-center gap-4">
          <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center text-3xl">✅</div>
          <p className="text-[#E8E4DE] font-semibold">{L.successMsg}</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#A8A298] mb-1.5">{L.nameLabel}</label>
              <input required className={inputCls} placeholder={L.namePh}
                value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A8A298] mb-1.5">{L.emailLabel}</label>
              <input required type="email" className={inputCls} placeholder={L.emailPh}
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#A8A298] mb-1.5">{L.subjectLabel}</label>
            <input required className={inputCls} placeholder={L.subjectPh}
              value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#A8A298] mb-1.5">{L.msgLabel}</label>
            <textarea required rows={5} className={`${inputCls} resize-none`} placeholder={L.msgPh}
              value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} />
          </div>
          <button type="submit" disabled={status === 'sending'}
            className="w-full py-3.5 rounded-xl font-bold text-sm bg-[#F5A623] hover:bg-[#F5A623]/90 text-[#0A0A0B] transition-all disabled:opacity-60 flex items-center justify-center gap-2">
            {status === 'sending' ? (
              <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>{L.sending}</>
            ) : (
              <>{L.sendBtn} →</>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

function ContactInfo({ L, language }: { L: ReturnType<typeof makeLang>; language: string }) {
  const waLink = `https://wa.me/${SITE_CONFIG.whatsapp}`;
  const hours = language === 'ar' ? SITE_CONFIG.workingHours.ar
    : language === 'fr' ? SITE_CONFIG.workingHours.fr
    : language === 'es' ? SITE_CONFIG.workingHours.es
    : language === 'pt' ? SITE_CONFIG.workingHours.pt
    : SITE_CONFIG.workingHours.en;
  const items = [
    {
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
      ),
      label: language === 'ar' ? 'الهاتف' : language === 'fr' ? 'Téléphone' : language === 'es' ? 'Teléfono' : language === 'pt' ? 'Telefone' : 'Phone',
      value: SITE_CONFIG.phone,
      href: `tel:${SITE_CONFIG.phone}`,
      color: '#F5A623',
    },
    {
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      label: L.emailContact,
      value: SITE_CONFIG.email,
      href: `mailto:${SITE_CONFIG.email}`,
      color: '#F5A623',
    },
    {
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      label: L.hoursLabel,
      value: hours,
      href: null,
      color: '#F5A623',
    },
  ];
  return (
    <div className="lg:col-span-2 space-y-5">
      {/* Info card */}
      <div className="bg-[#111114] border border-[#1F1F24] rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-[#E8E4DE]">{L.infoTitle}</h2>
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#1A1A1F] border border-[#1F1F24] flex items-center justify-center shrink-0 text-[#F5A623]">
              {item.icon}
            </div>
            <div>
              <div className="text-xs text-[#A8A298]/60 mb-0.5">{item.label}</div>
              {item.href ? (
                <a href={item.href} className="text-sm text-[#E8E4DE] hover:text-[#F5A623] transition-colors" dir="ltr">{item.value}</a>
              ) : (
                <span className="text-sm text-[#E8E4DE]">{item.value}</span>
              )}
            </div>
          </div>
        ))}
      </div>
      {/* WhatsApp CTA */}
      <a href={waLink} target="_blank" rel="noopener noreferrer"
        className="flex items-center gap-3 w-full bg-[#25D366]/10 border border-[#25D366]/30 hover:bg-[#25D366]/20 rounded-2xl p-5 transition-all group">
        <div className="w-11 h-11 rounded-xl bg-[#25D366]/20 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </div>
        <div className="flex-1">
          <div className="text-sm font-bold text-[#25D366]">{L.whatsappLabel}</div>
          <div className="text-xs text-[#A8A298] mt-0.5" dir="ltr">{SITE_CONFIG.whatsapp}</div>
        </div>
        <svg className="w-4 h-4 text-[#25D366]/50 group-hover:text-[#25D366] transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </a>
    </div>
  );
}
