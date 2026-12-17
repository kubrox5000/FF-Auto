'use client'

import type { LocaleValue } from '@/components/geo/GeoLocaleProvider'

export function BinancePayInstructions({ t }: { t: LocaleValue['t'] }) {
  const steps = [t('bp_step1'), t('bp_step2'), t('bp_step3'), t('bp_step4'), t('bp_step5')]

  return (
    <div>
      <p className="mb-3 text-xs font-bold uppercase tracking-wide text-gold">{t('bp_steps')}</p>
      <ol className="space-y-2.5">
        {steps.map((step, index) => (
          <li key={index} className="flex items-start gap-3 rounded-lg border border-border bg-card/50 p-3 text-sm">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-bold text-primary">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
