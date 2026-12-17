import type { Metadata } from 'next';
import Script from 'next/script';
import { Geist, Geist_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { AgentationGuard } from '@/components/AgentationGuard';
import { HappySeedsWatermark } from '@/components/HappySeedsWatermark';
import { GeoProvider } from '@/components/GeoProvider';
import { detectGeoServer } from '@/lib/geo';
import FacebookPixel from '@/components/FacebookPixel';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

const SEO_META = {
  ar: {
    title: 'FF Diamond - شحن ماسات Free Fire',
    description: 'المتجر الأول لشحن ماسات Free Fire بأسعار تنافسية. دفع آمن، تسليم فوري لجميع الدول.',
    keywords: 'شحن فري فاير, ماسات فري فاير, free fire diamonds, شحن الماس',
  },
  en: {
    title: 'FF Diamond - Free Fire Diamond Store',
    description: 'Top up Free Fire diamonds instantly at competitive prices. Secure payment, instant delivery worldwide.',
    keywords: 'free fire diamonds, ff diamonds, free fire top up, buy diamonds',
  },
  fr: {
    title: 'FF Diamond - Boutique Diamants Free Fire',
    description: 'Rechargez vos diamants Free Fire instantanément à prix compétitifs. Paiement sécurisé, livraison instantanée.',
    keywords: 'diamants free fire, recharge free fire, ff diamonds, acheter diamants',
  },
  es: {
    title: 'FF Diamond - Tienda de Diamantes Free Fire',
    description: 'Recarga diamantes Free Fire al instante a precios competitivos. Pago seguro, entrega instantánea.',
    keywords: 'diamantes free fire, recargar free fire, comprar diamantes ff',
  },
  pt: {
    title: 'FF Diamond - Loja de Diamantes Free Fire',
    description: 'Recarregue diamantes Free Fire na hora com preços competitivos. Pagamento seguro, entrega instantânea.',
    keywords: 'diamantes free fire, recarga free fire, comprar diamantes ff, dima ff',
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const geo  = await detectGeoServer();
  const lang = geo.language;
  const meta = SEO_META[lang] ?? SEO_META.ar;
  const base = 'https://ffdiamond.store';
  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    openGraph: {
      title: meta.title,
      description: meta.description,
      type: 'website',
      locale: lang === 'ar' ? 'ar_DZ' : lang === 'fr' ? 'fr_FR' : lang === 'es' ? 'es_ES' : lang === 'pt' ? 'pt_BR' : 'en_US',
      url: base,
      siteName: 'FF Diamond',
    },
    twitter: { card: 'summary_large_image', title: meta.title, description: meta.description },
    robots: { index: true, follow: true },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/icon.png', type: 'image/png' },
      ],
      shortcut: '/favicon.ico',
      apple: '/icon.png',
    },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const initialGeo = await detectGeoServer();
  const dir        = initialGeo.dir;
  return (
    <html lang={initialGeo.language === 'pt' ? 'pt-BR' : initialGeo.language} dir={dir}>
      <head>
        {process.env.NODE_ENV === 'production' && (
          <Script async src={process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL} data-website-id={process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID} />
        )}
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <GeoProvider initialGeo={initialGeo}>
          {children}
        </GeoProvider>
        <HappySeedsWatermark />
        <AgentationGuard />
        {process.env.NODE_ENV === 'production' && <Analytics />}
        <FacebookPixel />
      </body>
    </html>
  );
}
