'use client';

import { useState, useEffect } from 'react';

export interface SiteBrand {
  siteName:      string;
  logoUrl:       string;
  logoEmoji:     string;
  copyrightText: string;
  whatsapp:      string;
  phone:         string;
  email:         string;
  address:       string;
  workingHours:  string;
  facebookUrl:   string;
  instagramUrl:  string;
}

const DEFAULT: SiteBrand = {
  siteName: 'FF Diamond', logoUrl: '', logoEmoji: '💎', copyrightText: '',
  whatsapp: '13397463729', phone: '+1 339 746 3729',
  email: 'support@ffdiamond.com',
  address: '3215 Tenmile, Norfolk, VA 23513, United States',
  workingHours: 'Sun – Fri: 9:00 AM – 10:00 PM',
  facebookUrl:  '',
  instagramUrl: '',
};

// Cache in module scope so all components share one fetch
let cache: SiteBrand | null = null;
let fetching = false;
const listeners: Array<(b: SiteBrand) => void> = [];

function fetchBrand() {
  if (fetching || cache) return;
  fetching = true;
  fetch('/api/settings')
    .then(r => r.json())
    .then((d: Partial<SiteBrand>) => {
      cache = {
        siteName:      d.siteName      || DEFAULT.siteName,
        logoUrl:       d.logoUrl       || '',
        logoEmoji:     d.logoEmoji     || DEFAULT.logoEmoji,
        copyrightText: d.copyrightText || '',
        whatsapp:      d.whatsapp      || DEFAULT.whatsapp,
        phone:         d.phone         || DEFAULT.phone,
        email:         d.email         || DEFAULT.email,
        address:       d.address       || DEFAULT.address,
        workingHours:  d.workingHours  || DEFAULT.workingHours,
        facebookUrl:   d.facebookUrl   || '',
        instagramUrl:  d.instagramUrl  || '',
      };
      listeners.forEach(fn => fn(cache!));
    })
    .catch(() => { cache = DEFAULT; listeners.forEach(fn => fn(DEFAULT)); })
    .finally(() => { fetching = false; });
}

export function useSiteBrand(): SiteBrand {
  const [brand, setBrand] = useState<SiteBrand>(cache ?? DEFAULT);

  useEffect(() => {
    if (cache) { setBrand(cache); return; }
    listeners.push(setBrand);
    fetchBrand();
    return () => {
      const i = listeners.indexOf(setBrand);
      if (i !== -1) listeners.splice(i, 1);
    };
  }, []);

  return brand;
}

// Call this after saving settings to refresh all components
export function invalidateBrandCache() {
  cache = null;
  fetchBrand();
}
