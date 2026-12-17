'use client';

import { DiamondPackage, formatPrice } from '@/lib/packages';
import { useGeo } from './GeoProvider';

interface PackageCardProps {
  pkg: DiamondPackage;
  selected: boolean;
  onSelect: (pkg: DiamondPackage) => void;
}

export default function PackageCard({ pkg, selected, onSelect }: PackageCardProps) {
  const { t, currencyRate, currencySymbol } = useGeo();

  return (
    <button
      onClick={() => onSelect(pkg)}
      className={`card-gaming relative w-full rounded-2xl p-5 text-left transition-all cursor-pointer ${selected ? 'selected' : ''}`}
      aria-pressed={selected}
    >
      {pkg.popular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#F5A623] to-[#FF6B2B] text-[#0A0A0B] text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
          {t.packages.popular}
        </div>
      )}
      {pkg.bestValue && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#22c55e] to-[#16a34a] text-white text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
          {t.packages.bestValue}
        </div>
      )}
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${selected ? 'bg-gradient-to-br from-[#F5A623]/20 to-[#FF6B2B]/20 border border-[#F5A623]/40' : 'bg-[#1A1A1F] border border-[#1F1F24]'}`}>
          💎
        </div>
        <div>
          <div className={`text-2xl font-bold ${selected ? 'text-[#F5A623]' : 'text-[#E8E4DE]'}`}>
            {pkg.diamonds.toLocaleString('en-US')}
          </div>
          <div className="text-xs text-[#A8A298]">{t.packages.diamonds}</div>
        </div>
      </div>
      <div className={`text-xl font-bold ${selected ? 'shimmer-text' : 'text-[#E8E4DE]'}`}>
        {formatPrice(pkg.priceUSD, currencyRate, currencySymbol)}
      </div>
      <div className="text-xs text-[#A8A298] mt-0.5">≈ ${pkg.priceUSD} USD</div>
      <div className={`mt-3 w-full py-2 rounded-xl text-center text-sm font-semibold transition-all ${selected ? 'bg-gradient-to-r from-[#F5A623] to-[#FF6B2B] text-[#0A0A0B]' : 'bg-[#1A1A1F] text-[#A8A298] border border-[#1F1F24]'}`}>
        {selected ? '✓ ' + t.packages.select : t.packages.select}
      </div>
    </button>
  );
}
