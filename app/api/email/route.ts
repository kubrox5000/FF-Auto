import { NextRequest, NextResponse } from 'next/server';
import { readSettings } from '@/app/api/settings/route';

/* ─── HTML Email Template ─── */
function buildEmailHTML(data: {
  orderId: string;
  diamonds: number;
  playerId: string;
  fullName?: string;
  priceUsd: number;
  currency: string;
  lang: string;
}): { subject: string; html: string } {
  const { orderId, diamonds, playerId, fullName, priceUsd, currency, lang } = data;

  const t = {
    ar: {
      subject: `تم استلام طلبك! 🎉 — ${orderId}`,
      greeting: fullName ? `مرحباً ${fullName}،` : 'مرحباً،',
      intro: 'شكراً لك على ثقتك بنا. لقد تلقينا طلبك بنجاح.',
      orderSummary: 'ملخص الطلب',
      orderIdLabel: 'رقم الطلب',
      diamondsLabel: 'الماسات',
      playerIdLabel: 'معرّف اللاعب',
      amountLabel: 'المبلغ',
      noChargeTitle: '🔒 لم يتم خصم أي مبلغ من حسابك',
      noChargeDesc: 'نود إعلامك بأن عملية الدفع تمت بنجاح من الناحية التقنية، إلا أنه لم يتم خصم أي مبلغ من رصيدك أو بطاقتك.',
      stockTitle: '⚠️ نفاد مؤقت في مخزون الماسات',
      stockDesc: 'نظراً للطلب المتزايد بشكل غير مسبوق، تعذّر علينا إتمام طلبك في الوقت الراهن. نعمل حالياً على تجديد المخزون لتلبية الطلب.',
      supportTitle: '📩 سيتواصل معك فريق الدعم',
      supportDesc: 'سيقوم أحد أعضاء فريق الدعم بالتواصل معك فور توفر المخزون، لإتمام طلبك وضمان حصولك على ماساتك بشكل كامل.',
      supportNote: 'نعتذر عن هذا الانقطاع المؤقت ونقدّر صبرك وتفهّمك.',
      footer: 'جميع الحقوق محفوظة © FF Diamond',
      dir: 'rtl',
    },
    en: {
      subject: `Order Received! 🎉 — ${orderId}`,
      greeting: fullName ? `Hello ${fullName},` : 'Hello,',
      intro: 'Thank you for trusting us. We have successfully received your order.',
      orderSummary: 'Order Summary',
      orderIdLabel: 'Order ID',
      diamondsLabel: 'Diamonds',
      playerIdLabel: 'Player ID',
      amountLabel: 'Amount',
      noChargeTitle: '🔒 No Amount Has Been Deducted',
      noChargeDesc: 'We would like to inform you that the payment process was technically completed, however no amount has been charged to your account or card.',
      stockTitle: '⚠️ Temporary Diamond Stock Shortage',
      stockDesc: 'Due to an unprecedented surge in demand, we were unable to complete your order at this time. We are actively replenishing our stock to meet the demand.',
      supportTitle: '📩 Our Support Team Will Contact You',
      supportDesc: 'A member of our support team will reach out to you as soon as stock is available to complete your order and ensure you receive your diamonds in full.',
      supportNote: 'We sincerely apologize for this temporary inconvenience and appreciate your patience and understanding.',
      footer: 'All rights reserved © FF Diamond',
      dir: 'ltr',
    },
    fr: {
      subject: `Commande Reçue ! 🎉 — ${orderId}`,
      greeting: fullName ? `Bonjour ${fullName},` : 'Bonjour,',
      intro: 'Merci pour votre confiance. Nous avons bien reçu votre commande.',
      orderSummary: 'Récapitulatif de la Commande',
      orderIdLabel: 'Numéro de Commande',
      diamondsLabel: 'Diamants',
      playerIdLabel: 'ID du Joueur',
      amountLabel: 'Montant',
      noChargeTitle: '🔒 Aucun Montant Débité',
      noChargeDesc: "Nous vous informons que le processus de paiement s'est effectué techniquement, cependant aucun montant n'a été prélevé sur votre compte ou carte.",
      stockTitle: '⚠️ Rupture Temporaire de Stock',
      stockDesc: "En raison d'une demande sans précédent, nous n'avons pas pu finaliser votre commande pour le moment. Nous réapprovisionnons activement notre stock.",
      supportTitle: '📩 Notre Équipe Vous Contactera',
      supportDesc: 'Un membre de notre équipe de support vous contactera dès que le stock sera disponible pour finaliser votre commande.',
      supportNote: 'Nous nous excusons sincèrement pour ce désagrément temporaire et apprécions votre patience.',
      footer: 'Tous droits réservés © FF Diamond',
      dir: 'ltr',
    },
    es: {
      subject: `¡Pedido Recibido! 🎉 — ${orderId}`,
      greeting: fullName ? `Hola ${fullName},` : 'Hola,',
      intro: 'Gracias por tu confianza. Hemos recibido tu pedido correctamente.',
      orderSummary: 'Resumen del Pedido',
      orderIdLabel: 'ID de Pedido',
      diamondsLabel: 'Diamantes',
      playerIdLabel: 'ID del Jugador',
      amountLabel: 'Monto',
      noChargeTitle: '🔒 No Se Ha Deducido Ningún Monto',
      noChargeDesc: 'Le informamos que el proceso de pago se completó técnicamente, sin embargo no se ha cobrado ningún monto a su cuenta o tarjeta.',
      stockTitle: '⚠️ Escasez Temporal de Stock de Diamantes',
      stockDesc: 'Debido a una demanda sin precedentes, no pudimos completar su pedido en este momento. Estamos reabasteciendo activamente nuestro inventario.',
      supportTitle: '📩 Nuestro Equipo de Soporte Le Contactará',
      supportDesc: 'Un miembro de nuestro equipo de soporte se pondrá en contacto con usted tan pronto como haya stock disponible para completar su pedido.',
      supportNote: 'Nos disculpamos sinceramente por este inconveniente temporal y agradecemos su paciencia y comprensión.',
      footer: 'Todos los derechos reservados © FF Diamond',
      dir: 'ltr',
    },
  };

  const c = t[lang as keyof typeof t] || t.en;
  const isRtl = c.dir === 'rtl';

  const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${c.dir}">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${c.subject}</title>
</head>
<body style="margin:0;padding:0;background:#0A0A0B;font-family:${isRtl ? "'Segoe UI',Tahoma,Arial" : "'Segoe UI',Helvetica,Arial"},sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#0A0A0B;padding:32px 16px;">
<tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">

  <!-- Logo Header -->
  <tr><td align="center" style="padding-bottom:24px;">
    <table cellpadding="0" cellspacing="0">
      <tr>
        <td style="background:linear-gradient(135deg,#F5A623,#FF6B2B);border-radius:16px;width:52px;height:52px;text-align:center;vertical-align:middle;">
          <span style="font-size:28px;line-height:52px;">💎</span>
        </td>
        <td style="padding-${isRtl ? 'right' : 'left'}:12px;">
          <span style="font-size:22px;font-weight:800;color:#E8E4DE;">FF Diamond</span>
        </td>
      </tr>
    </table>
  </td></tr>

  <!-- Card -->
  <tr><td style="background:#111114;border:1px solid #2a2a30;border-radius:24px;overflow:hidden;">

    <!-- Top orange strip -->
    <table width="100%" cellpadding="0" cellspacing="0">
      <tr><td style="background:linear-gradient(90deg,#F5A623,#FF6B2B);height:4px;"></td></tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px;">

      <!-- Checkmark icon -->
      <tr><td align="center" style="padding-bottom:20px;">
        <div style="background:linear-gradient(135deg,#F5A623,#FF6B2B);width:64px;height:64px;border-radius:50%;display:inline-block;text-align:center;line-height:64px;">
          <span style="font-size:32px;">✅</span>
        </div>
      </td></tr>

      <!-- Title -->
      <tr><td align="center" style="padding-bottom:8px;">
        <h1 style="margin:0;font-size:24px;font-weight:800;color:#E8E4DE;">${c.greeting}</h1>
      </td></tr>
      <tr><td align="center" style="padding-bottom:28px;">
        <p style="margin:0;font-size:15px;color:#A8A298;">${c.intro}</p>
      </td></tr>

      <!-- Order Summary Box -->
      <tr><td style="padding-bottom:20px;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#1A1A1F;border:1px solid #2a2a30;border-radius:16px;overflow:hidden;">
          <tr><td style="padding:16px 20px;border-bottom:1px solid #2a2a30;">
            <span style="font-size:13px;font-weight:700;color:#F5A623;text-transform:uppercase;letter-spacing:1px;">📋 ${c.orderSummary}</span>
          </td></tr>
          <tr><td style="padding:16px 20px;">
            <table width="100%" cellpadding="6" cellspacing="0">
              <tr>
                <td style="color:#A8A298;font-size:13px;">${c.orderIdLabel}</td>
                <td align="${isRtl ? 'left' : 'right'}" style="color:#E8E4DE;font-family:monospace;font-size:12px;">${orderId}</td>
              </tr>
              <tr style="border-top:1px solid #2a2a30;">
                <td style="color:#A8A298;font-size:13px;">${c.diamondsLabel}</td>
                <td align="${isRtl ? 'left' : 'right'}" style="color:#F5A623;font-weight:700;font-size:15px;">💎 ${diamonds.toLocaleString('en-US')}</td>
              </tr>
              <tr style="border-top:1px solid #2a2a30;">
                <td style="color:#A8A298;font-size:13px;">${c.playerIdLabel}</td>
                <td align="${isRtl ? 'left' : 'right'}" style="color:#E8E4DE;font-family:monospace;font-size:13px;">${playerId}</td>
              </tr>
              <tr style="border-top:1px solid #2a2a30;">
                <td style="color:#A8A298;font-size:13px;">${c.amountLabel}</td>
                <td align="${isRtl ? 'left' : 'right'}" style="color:#E8E4DE;font-weight:600;font-size:14px;">$${priceUsd.toFixed(2)} ${currency}</td>
              </tr>
            </table>
          </td></tr>
        </table>
      </td></tr>

      <!-- Notice 1: No Charge -->
      <tr><td style="padding-bottom:12px;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#052e16;border:1px solid #166534;border-radius:14px;padding:16px;">
          <tr>
            <td width="36" style="vertical-align:top;padding-${isRtl ? 'left' : 'right'}:12px;">
              <div style="background:#166534;border-radius:8px;width:32px;height:32px;text-align:center;line-height:32px;font-size:16px;">🔒</div>
            </td>
            <td>
              <p style="margin:0 0 4px 0;color:#4ade80;font-weight:700;font-size:13px;">${c.noChargeTitle}</p>
              <p style="margin:0;color:#86efac;font-size:12px;line-height:1.6;">${c.noChargeDesc}</p>
            </td>
          </tr>
        </table>
      </td></tr>

      <!-- Notice 2: Stock -->
      <tr><td style="padding-bottom:12px;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#1c1200;border:1px solid #854d0e;border-radius:14px;padding:16px;">
          <tr>
            <td width="36" style="vertical-align:top;padding-${isRtl ? 'left' : 'right'}:12px;">
              <div style="background:#854d0e;border-radius:8px;width:32px;height:32px;text-align:center;line-height:32px;font-size:16px;">⚠️</div>
            </td>
            <td>
              <p style="margin:0 0 4px 0;color:#fbbf24;font-weight:700;font-size:13px;">${c.stockTitle}</p>
              <p style="margin:0;color:#fde68a;font-size:12px;line-height:1.6;">${c.stockDesc}</p>
            </td>
          </tr>
        </table>
      </td></tr>

      <!-- Notice 3: Support -->
      <tr><td style="padding-bottom:8px;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;border:1px solid #1e40af;border-radius:14px;padding:16px;">
          <tr>
            <td width="36" style="vertical-align:top;padding-${isRtl ? 'left' : 'right'}:12px;">
              <div style="background:#1e40af;border-radius:8px;width:32px;height:32px;text-align:center;line-height:32px;font-size:16px;">📩</div>
            </td>
            <td>
              <p style="margin:0 0 4px 0;color:#60a5fa;font-weight:700;font-size:13px;">${c.supportTitle}</p>
              <p style="margin:0 0 6px 0;color:#93c5fd;font-size:12px;line-height:1.6;">${c.supportDesc}</p>
              <p style="margin:0;color:#64748b;font-size:11px;font-style:italic;">${c.supportNote}</p>
            </td>
          </tr>
        </table>
      </td></tr>

    </table>
  </td></tr>

  <!-- Footer -->
  <tr><td align="center" style="padding:24px 0 8px;">
    <p style="margin:0;color:#4a4a54;font-size:12px;">${c.footer}</p>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;

  return { subject: c.subject, html };
}

/* ─── Route Handler ─── */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      to: string;
      orderId: string;
      diamonds: number;
      playerId: string;
      fullName?: string;
      priceUsd: number;
      currency?: string;
      lang?: string;
    };

    if (!body.to || !body.orderId || !body.diamonds || !body.playerId) {
      return NextResponse.json({ error: 'missing required fields' }, { status: 400 });
    }

    const lang     = body.lang || 'en';
    const currency = body.currency || 'USD';
    const { subject, html } = buildEmailHTML({
      orderId:  body.orderId,
      diamonds: body.diamonds,
      playerId: body.playerId,
      fullName: body.fullName,
      priceUsd: body.priceUsd,
      currency,
      lang,
    });

    // Try env var first, then fall back to saved settings
    const siteSettings = await readSettings();
    const resendKey = process.env.RESEND_API_KEY || siteSettings.resendApiKey;
    if (!resendKey) {
      // No key configured — silently succeed so order flow isn't blocked
      console.warn('[email] RESEND_API_KEY not set — email skipped');
      return NextResponse.json({ success: true, skipped: true });
    }

    const fromDomain = process.env.EMAIL_FROM || siteSettings.emailFrom || 'FF Diamond <onboarding@resend.dev>';

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: fromDomain, to: [body.to], subject, html }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error('[email] Resend error:', data);
      return NextResponse.json({ error: data.message || 'email send failed' }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: data.id });
  } catch (err) {
    console.error('[email] route error:', err);
    return NextResponse.json({ error: 'internal error' }, { status: 500 });
  }
}
