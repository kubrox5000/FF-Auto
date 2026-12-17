'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import PackageCard from '@/components/PackageCard';
import OrderForm from '@/components/OrderForm';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import ReviewsSection from '@/components/ReviewsSection';
import SiteComments from '@/components/SiteComments';
import CustomerComments from '@/components/CustomerComments';
import HomeFAQ from '@/components/HomeFAQ';
import { trackViewContent } from '@/lib/facebook-pixel';
import { useGeo } from '@/components/GeoProvider';
import { DIAMOND_PACKAGES, DiamondPackage } from '@/lib/packages';

function HomeContent() {
  const [selectedPackage, setSelectedPackage] = useState<DiamondPackage | null>(null);
  const { t, dir } = useGeo();

  // ViewContent — fire once when the packages section mounts
  useEffect(() => {
    trackViewContent({ content_name: 'Free Fire Diamonds', content_type: 'product' });
  }, []);

  const handlePackageSelect = (pkg: DiamondPackage) => {
    setSelectedPackage(pkg);
    setTimeout(() => {
      document.getElementById('order-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  return (
    <div style={{ direction: dir }} className="min-h-screen bg-[#0A0A0B]">
      <Navbar />

      {/* Hero Section */}
      <section className="hero-bg pt-24 pb-16 px-4 md:px-8 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-[#F5A623]/10 border border-[#F5A623]/30 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 rounded-full bg-[#F5A623] animate-pulse" />
            <span className="text-[#F5A623] text-sm font-medium">{t.hero.badge}</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-[#E8E4DE] mb-4 leading-tight">
            {t.hero.title}{' '}
            <span className="shimmer-text">{t.hero.titleHighlight}</span>
          </h1>
          <p className="text-[#A8A298] text-lg md:text-xl max-w-2xl mx-auto mb-10">
            {t.hero.subtitle}
          </p>
          <div className="flex flex-wrap justify-center gap-4 md:gap-8 mb-12">
            {[
              { icon: '⚡', label: t.trust.instant },
              { icon: '🔒', label: t.trust.secure },
              { icon: '🎧', label: t.trust.support },
              { icon: '✅', label: `+50K ${t.trust.customers}` },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-[#A8A298]">
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
          <div className="diamond-float text-6xl md:text-8xl mb-4">💎</div>
        </div>
      </section>

      {/* Packages + Order */}
      <section id="packages" className="px-4 md:px-8 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-[#E8E4DE] mb-3">{t.packages.title}</h2>
            <p className="text-[#A8A298]">{t.packages.subtitle}</p>
          </div>
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {DIAMOND_PACKAGES.map(pkg => (
                  <PackageCard key={pkg.id} pkg={pkg} selected={selectedPackage?.id === pkg.id} onSelect={handlePackageSelect} />
                ))}
              </div>
            </div>
            <div id="order-section" className="w-full lg:w-80 xl:w-96 shrink-0">
              <div className="sticky top-20">
                <OrderForm selectedPackage={selectedPackage} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="px-4 md:px-8 py-16 bg-[#111114]/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#E8E4DE] mb-3">{t.howItWorks.title}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: '🎯', title: t.howItWorks.step1Title, desc: t.howItWorks.step1Desc, step: '01' },
              { icon: '🆔', title: t.howItWorks.step2Title, desc: t.howItWorks.step2Desc, step: '02' },
              { icon: '💳', title: t.howItWorks.step3Title, desc: t.howItWorks.step3Desc, step: '03' },
              { icon: '💎', title: t.howItWorks.step4Title, desc: t.howItWorks.step4Desc, step: '04' },
            ].map((item, i) => (
              <div key={i} className="relative text-center group">
                {i < 3 && <div className="hidden md:block absolute top-8 start-[60%] w-full h-px bg-gradient-to-r from-[#F5A623]/30 to-transparent z-0" />}
                <div className="relative z-10">
                  <div className="w-16 h-16 mx-auto mb-4 bg-[#1A1A1F] border border-[#1F1F24] rounded-2xl flex items-center justify-center text-2xl group-hover:border-[#F5A623]/40 transition-all">
                    {item.icon}
                  </div>
                  <div className="text-xs font-bold text-[#F5A623] mb-1">{item.step}</div>
                  <h3 className="text-[#E8E4DE] font-semibold mb-2">{item.title}</h3>
                  <p className="text-[#A8A298] text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SiteComments />
      <CustomerComments />
      <ReviewsSection />
      <HomeFAQ />

      {/* CTA */}
      <section className="px-4 md:px-8 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-gradient-to-br from-[#111114] to-[#1A1A1F] border border-[#F5A623]/20 rounded-3xl p-10">
            <div className="text-5xl mb-4 diamond-float">💎</div>
            <h2 className="text-3xl font-bold text-[#E8E4DE] mb-3">{t.hero.title} {t.hero.titleHighlight}</h2>
            <p className="text-[#A8A298] mb-6">{t.hero.subtitle}</p>
            <a href="#packages" className="inline-block btn-gold px-8 py-3 rounded-xl font-bold text-lg">
              {t.packages.select} ↑
            </a>
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </div>
  );
}

export default function Home() {
  return <HomeContent />;
}
