import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { AppRouterContext, type AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { GeoLocaleProvider } from '../components/geo/GeoLocaleProvider'
import { PaymentClient } from '../components/site/PaymentClient'
import { BinancePayClient } from '../components/site/BinancePayClient'
import { CryptoIcon } from '../components/site/CryptoIcon'
import { t } from './i18n'
import { PAYMENT_METHODS } from './orders'
import type { Lang } from './currencies'
import type { PublicOrder } from './types'

const router: AppRouterInstance = {
  bfcacheId: 'test-router',
  back: () => {},
  forward: () => {},
  refresh: () => {},
  push: () => {},
  replace: () => {},
  prefetch: () => {},
}

const order: PublicOrder = {
  id: 1,
  orderNumber: 'TEST-ORDER',
  packageId: 1,
  diamonds: 100,
  playerUid: '12345678',
  nickname: null,
  server: 'Global',
  email: null,
  country: null,
  phone: null,
  amountUsd: '19.99',
  amountUsdt: '19.99',
  paymentMethod: 'BINANCE_PAY',
  walletAddress: 'test-recipient-account',
  txId: null,
  proofUrl: null,
  couponCode: null,
  status: 'pending_payment',
  adminNotes: null,
  createdAt: '2026-10-03T00:00:00Z',
  updatedAt: '2026-10-03T00:00:00Z',
}

function renderPayment(children: ReactNode, lang: Lang = 'ar'): string {
  return renderToStaticMarkup(
    <AppRouterContext.Provider value={router}>
      <GeoLocaleProvider initialLocale={{ lang, currency: 'SAR' }}>
        {children}
      </GeoLocaleProvider>
    </AppRouterContext.Provider>,
  )
}

test('Bybit uses a contrasting background and readable white and gold wordmark', () => {
  const markup = renderToStaticMarkup(createElement(CryptoIcon, { id: 'BYBIT', className: 'h-8 w-8' }))

  assert.ok(markup.includes('viewBox="0 0 32 32"'))
  assert.ok(markup.includes('class="h-8 w-8"'))
  assert.ok(markup.includes('role="img" aria-label="Bybit"'))
  assert.ok(markup.includes('<rect width="32" height="32" rx="6" fill="#15182A"'))
  assert.ok(markup.includes('fill="#FFFFFF"'))
  assert.ok(markup.includes('fill="#F6A500"'))
})

test('Binance Pay uses the company symbol rather than the BNB coin icon', () => {
  const markup = renderToStaticMarkup(createElement(CryptoIcon, { id: 'BINANCE_PAY', className: 'h-8 w-8' }))

  assert.ok(markup.includes('viewBox="0 0 126.61 126.61"'))
  assert.ok(markup.includes('class="h-8 w-8"'))
  assert.ok(markup.includes('role="img" aria-label="Binance Pay"'))
  assert.ok(markup.includes('fill="#181A20"'))
  assert.ok(markup.includes('fill="#F0B90B"'))
  assert.ok(markup.includes('M97.99 63.31'))
  assert.ok(!markup.includes('<circle'))

  const coinMarkup = renderToStaticMarkup(createElement(CryptoIcon, { id: 'BNB' }))
  assert.ok(coinMarkup.includes('aria-label="BNB"'))
  assert.ok(coinMarkup.includes('<circle'))
})

test('RedotPay uses its brand symbol rather than a generic red circle', () => {
  const markup = renderToStaticMarkup(createElement(CryptoIcon, { id: 'REDOTPAY', className: 'h-8 w-8' }))

  assert.ok(markup.includes('role="img" aria-label="RedotPay"'))
  assert.ok(markup.includes('fill="#FFFFFF"'))
  assert.equal((markup.match(/fill="#EB0028"/g) ?? []).length, 2)
  assert.ok(!markup.includes('<circle'))
})

test('Binance Pay orders show account transfer instructions without wallet or network guidance', () => {
  const languages: Lang[] = ['ar', 'en', 'fr', 'es', 'pt']

  for (const lang of languages) {
    const markup = renderPayment(createElement(PaymentClient, { order }), lang)
    assert.ok(markup.includes(t(lang, 'bp_id_label')))
    assert.ok(markup.includes('Binance ID'))
    assert.ok(markup.includes('19.99 USDT'))
    assert.ok(markup.includes('74,96'))
    assert.equal((markup.match(/<li\b/g) ?? []).length, 5)
    assert.ok(!markup.includes(t(lang, 'pay_step1')))
    assert.ok(!markup.includes(t(lang, 'pay_step_warn')))
    assert.ok(!markup.includes(t(lang, 'pay_fees')))
    assert.ok(!markup.includes('Tron Network'))
    assert.ok(markup.includes('aria-label="test-recipient-account"'))
    assert.ok(markup.includes(t(lang, 'pay_scan_binance_id')))
    assert.ok(markup.includes(t(lang, 'bp_copy_id')))
    assert.ok(!markup.includes(t(lang, 'pay_wallet_type')))
    assert.ok(!markup.includes(t(lang, 'pay_wallet_copy')))
  }
})

test('crypto orders retain their wallet, network and fee instructions', () => {
  const markup = renderPayment(createElement(PaymentClient, {
    order: { ...order, paymentMethod: 'USDT_TRC20' },
  }))

  assert.ok(markup.includes(t('ar', 'pay_step1')))
  assert.ok(markup.includes(t('ar', 'pay_step_warn')))
  assert.ok(markup.includes(t('ar', 'pay_fees')))
  assert.ok(markup.includes('Tron Network'))
  assert.ok(!markup.includes(t('ar', 'bp_id_label')))
})

test('wallet orders show account transfer guidance in every supported language', () => {
  const languages: Lang[] = ['ar', 'en', 'fr', 'es', 'pt']
  const walletMethods = PAYMENT_METHODS.filter((method) => method.cat === 'wallet' && method.id !== 'BINANCE_PAY')

  for (const method of walletMethods) {
    for (const lang of languages) {
      const markup = renderPayment(createElement(PaymentClient, {
        order: { ...order, paymentMethod: method.id },
      }), lang)
      const instructions = [
        'pay_wallet_type', 'pay_wallet_recipient', 'pay_wallet_copy', 'pay_wallet_hint',
        'pay_wallet_step1', 'pay_wallet_step2', 'pay_wallet_step3', 'pay_wallet_step4',
        'pay_wallet_step_warn', 'pay_wallet_warning', 'pay_wallet_review', 'pay_wallet_fees',
      ] as const

      for (const key of instructions) {
        const text = renderToStaticMarkup(createElement('span', null, t(lang, key, { method: method.label }))).slice(6, -7)
        assert.ok(markup.includes(text), `${method.id} ${lang} should show ${key}`)
      }
      assert.ok(markup.includes('test-recipient-account'))
      assert.ok(!markup.includes('aria-label="test-recipient-account"'))
      for (const key of ['pay_step1', 'pay_step2', 'pay_step_warn', 'pay_fees', 'pay_auto'] as const) {
        const text = renderToStaticMarkup(createElement('span', null, t(lang, key))).slice(6, -7)
        assert.ok(!markup.includes(text), `${method.id} ${lang} should not show ${key}`)
      }
      assert.ok(!markup.includes(t(lang, 'pay_network', { net: method.network })))
      assert.ok(!markup.includes(t(lang, 'pay_wallet_waiting')))
    }
  }
})

test('wallet payments under review describe administrative confirmation', () => {
  const markup = renderPayment(createElement(PaymentClient, {
    order: { ...order, paymentMethod: 'WISE', status: 'payment_review' },
  }))

  assert.ok(markup.includes(t('ar', 'pay_wallet_waiting')))
  assert.ok(!markup.includes(t('ar', 'pay_waiting_sub')))
})

test('standalone Binance Pay uses the same five account transfer steps', () => {
  const markup = renderPayment(createElement(BinancePayClient, { binancePayId: 'test-recipient-account' }))

  assert.ok(markup.includes(t('ar', 'bp_id_label')))
  assert.ok(markup.includes('Binance ID'))
  assert.equal((markup.match(/<li\b/g) ?? []).length, 5)
  assert.ok(markup.includes('aria-label="test-recipient-account"'))
  assert.ok(markup.includes(t('ar', 'pay_scan_binance_id')))
  assert.ok(markup.includes(t('ar', 'bp_copy_id')))
})

test('Binance Pay displays the configured payment QR code when provided', () => {
  const binancePayQr = 'https://example.test/payment-code'
  const markup = renderPayment(createElement(PaymentClient, { order, binancePayQr }))

  assert.ok(markup.includes(`aria-label="${binancePayQr}"`))
  assert.ok(markup.includes(t('ar', 'pay_scan_binance')))
  assert.ok(!markup.includes('aria-label="test-recipient-account"'))
  assert.ok(!markup.includes(t('ar', 'pay_scan_binance_id')))
  assert.ok(markup.includes(t('ar', 'bp_copy_id')))
})

test('standalone Binance Pay prefers the configured payment link and retains account copying', () => {
  const binancePayQr = 'https://example.test/payment-code'
  const markup = renderPayment(createElement(BinancePayClient, {
    binancePayId: 'test-recipient-account',
    binancePayQr: `  ${binancePayQr}  `,
  }))

  assert.ok(markup.includes(`aria-label="${binancePayQr}"`))
  assert.ok(markup.includes(t('ar', 'pay_scan_binance')))
  assert.ok(!markup.includes(t('ar', 'pay_scan_binance_id')))
  assert.ok(markup.includes('test-recipient-account'))
  assert.ok(markup.includes(t('ar', 'bp_copy_id')))
})

test('whitespace-only payment links fall back to the recipient ID on both pages', () => {
  const pages = [
    createElement(PaymentClient, { order, binancePayQr: '   ' }),
    createElement(BinancePayClient, { binancePayId: order.walletAddress!, binancePayQr: '   ' }),
  ]

  for (const page of pages) {
    const markup = renderPayment(page)
    assert.ok(markup.includes('aria-label="test-recipient-account"'))
    assert.ok(markup.includes(t('ar', 'pay_scan_binance_id')))
  }
})

test('Binance Pay does not generate a QR code when no recipient details are configured', () => {
  const pages = [
    createElement(PaymentClient, { order: { ...order, walletAddress: null }, binancePayQr: '   ' }),
    createElement(BinancePayClient, { binancePayId: '', binancePayQr: '   ' }),
  ]

  for (const page of pages) {
    const markup = renderPayment(page)
    assert.ok(!markup.includes(t('ar', 'pay_scan_binance')))
    assert.ok(!markup.includes(t('ar', 'pay_scan_binance_id')))
    assert.match(markup, /<button[^>]*disabled=""[^>]*aria-label="نسخ معرّف حساب المستلم"/)
  }
})
