export interface DiamondPackage {
  id: string;
  diamonds: number;
  bonus: number;
  priceUSD: number;
  popular?: boolean;
  bestValue?: boolean;
}

export const DIAMOND_PACKAGES: DiamondPackage[] = [
  { id: 'pkg_100',  diamonds: 100,  bonus: 0, priceUSD: 0.49 },
  { id: 'pkg_310',  diamonds: 310,  bonus: 0, priceUSD: 1.49 },
  { id: 'pkg_520',  diamonds: 520,  bonus: 0, priceUSD: 2.49, popular: true },
  { id: 'pkg_1060', diamonds: 1060, bonus: 0, priceUSD: 3.49 },
  { id: 'pkg_2180', diamonds: 2180, bonus: 0, priceUSD: 5.49, bestValue: true },
  { id: 'pkg_5600', diamonds: 5600, bonus: 0, priceUSD: 7.49 },
];

export function formatPrice(priceUSD: number, rate: number, symbol: string): string {
  const converted = priceUSD * rate;
  if (converted >= 100) {
    return `${symbol} ${Math.round(converted).toLocaleString('en-US')}`;
  }
  return `${symbol} ${converted.toFixed(2)}`;
}
