'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Copy, Check, Clock, Loader2, ShieldCheck, ArrowRight, AlertTriangle, Wifi, Banknote, Send, Zap, Info as InfoIcon } from 'lucide-react'
import { PAYMENT_METHODS } from '@/lib/orders'
import { QRCodeSVG } from 'qrcode.react'
import { CryptoIcon } from '@/components/site/CryptoIcon'
import { BinancePayInstructions } from '@/components/site/BinancePayInstructions'
import { coinForMethod, cryptoAmount } from '@/lib/crypto-rates'
import { useCryptoRates } from '@/lib/use-crypto-rates'
import { useLocale } from '@/components/geo/GeoLocaleProvider'
import type { PublicOrder } from '@/lib/types'

export function PaymentClient({ order, binancePayQr = '' }: { order: PublicOrder; binancePayQr?: string }) {
  const router = useRouter()
  const { t, formatPrice, currency } = useLocale()
  const [methods, setMethods] = useState<{ id: string; label: string; network: string; cat: string }[]>(
    PAYMENT_METHODS.map((m) => ({ id: m.id, label: m.label, network: m.network, cat: m.cat })),
  )
  const [copied, setCopied] = useState<'addr' | 'amt' | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState(order.status)

  // Load live payment methods from the DB (falls back to static defaults).
  useEffect(() => {
    fetch('/api/payment-methods')
      .then((r) => r.json())
      .then((data: { methods?: { key: string; label: string; network: string; cat: string }[] }) => {
        if (data.methods?.length) {
          setMethods(data.methods.map((m) => ({ id: m.key, label: m.label, network: m.network, cat: m.cat })))
        }
      })
      .catch(() => {})
  }, [])

  const method = methods.find((m) => m.id === order.paymentMethod)
  const isWallet = method?.cat === 'wallet'
  const isAccountTransfer = isWallet && order.paymentMethod !== 'BINANCE_PAY'

  // Exact amount to send in the selected coin (falls back to USDT).
  const coin = coinForMethod(order.paymentMethod)
  const rates = useCryptoRates(!!coin && !coin.stable)
  const usdtAmount = parseFloat(order.amountUsdt).toFixed(2)
  const coinTotal = cryptoAmount(parseFloat(order.amountUsdt), order.paymentMethod, rates)
  const exactAmount = coinTotal?.amount ?? usdtAmount
  const exactSymbol = coinTotal?.symbol ?? 'USDT'
  const waitingRate = !!coin && !coin.stable && !coinTotal
  const [remaining, setRemaining] = useState(0)
  useEffect(() => {
    const deadline = new Date(order.createdAt).getTime() + 30 * 60 * 1000
    const tick = () => setRemaining(Math.max(0, deadline - Date.now()))
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [order.createdAt])

  const mins = Math.floor(remaining / 60000)
  const secs = Math.floor((remaining % 60000) / 1000)
  const expired = remaining <= 0

  const alreadySubmitted = status === 'payment_review'
  const cancelled = status === 'cancelled'

  // While under review, poll the order and only move to the confirmation page once an admin confirms it.
  useEffect(() => {
    if (status === 'paid' || status === 'processing' || status === 'completed') {
      router.push(`/payment/confirmed?order=${order.orderNumber}`)
      return
    }
    if (status !== 'payment_review') return
    const poll = setInterval(() => {
      fetch(`/api/orders/${order.orderNumber}`, { cache: 'no-store' })
        .then((r) => r.json())
        .then((data: { order?: { status: string } }) => {
          if (data.order?.status) setStatus(data.order.status)
        })
        .catch(() => {})
    }, 8000)
    return () => clearInterval(poll)
  }, [status, order.orderNumber, router])

  async function copy(text: string, which: 'addr' | 'amt') {
    await navigator.clipboard.writeText(text)
    setCopied(which)
    toast.success(t('pay_copied'))
    setTimeout(() => setCopied(null), 1500)
  }

  async function submit() {
    setSubmitting(true)
    try {
      const res = await fetch(`/api/orders/${order.orderNumber}/proof`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cryptoAmount: coinTotal ? `${coinTotal.amount} ${coinTotal.symbol}` : null }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || t('err_failed'))
      toast.success(t('pay_submitted_toast'))
      setStatus('payment_review')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('err_generic'))
    } finally {
      setSubmitting(false)
    }
  }

  const isBinancePay = order.paymentMethod === 'BINANCE_PAY'
  const paymentQr = binancePayQr.trim()
  const qrValue = isBinancePay ? paymentQr || order.walletAddress?.trim() || '' : order.walletAddress || ''
  const showQr = !!qrValue && (!isWallet || isBinancePay)

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      {/* Left: payment instructions */}
      <div>
        <div className="glass rounded-2xl border p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">{t('pay_order')}</p>
              <p className="font-mono text-lg font-bold" translate="no">{order.orderNumber}</p>
            </div>
            <div
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${
                expired && !alreadySubmitted && !cancelled
                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                  : 'border-gold/30 bg-gold/10 text-gold'
              }`}
              translate="no"
            >
              <Clock className="h-4 w-4" />
              {alreadySubmitted ? t('pay_submitted') : expired ? t('pay_expired') : `${mins}:${String(secs).padStart(2, '0')}`}
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-gold/30 bg-gold/10 p-4">
            <p className="text-xs font-medium text-muted-foreground">{t('pay_local_price')}</p>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <p className="text-2xl font-extrabold text-gold" dir="ltr" translate="no">
                {formatPrice(Number(order.amountUsd))}
              </p>
              <span className="text-xs text-muted-foreground" dir="ltr" translate="no">{currency}</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{t('pay_local_price_hint')}</p>
          </div>

          <div className={`mt-6 grid gap-6 ${isBinancePay ? '' : 'sm:grid-cols-[auto_1fr] sm:items-start'}`}>
            {/* Payment instructions card */}
            {!isBinancePay && (
            <div className="mx-auto w-[168px] shrink-0 rounded-2xl border border-border bg-secondary/40 p-4">
              <div className="mb-3 flex items-center gap-2">
                <CryptoIcon id={order.paymentMethod} className="h-8 w-8" />
                <div>
                  <p className="text-xs font-bold text-foreground" translate="no">{method?.label ?? 'USDT'}</p>
                  <p className="text-[10px] text-muted-foreground" translate={isAccountTransfer ? undefined : 'no'}>{isAccountTransfer ? t('pay_wallet_type') : method?.network ?? ''}</p>
                </div>
              </div>
              <div className="space-y-2.5">
                <Step icon={<Send className="h-3 w-3" />} num="1" text={t(isAccountTransfer ? 'pay_wallet_step1' : 'pay_step1')} />
                <Step icon={<Wifi className="h-3 w-3" />} num="2" text={t(isAccountTransfer ? 'pay_wallet_step2' : 'pay_step2')} />
                <Step icon={<Banknote className="h-3 w-3" />} num="3" text={t(isAccountTransfer ? 'pay_wallet_step3' : 'pay_step3')} />
                <Step icon={<ShieldCheck className="h-3 w-3" />} num="4" text={t(isAccountTransfer ? 'pay_wallet_step4' : 'pay_step4')} />
              </div>
              <div className="mt-3 flex items-start gap-1.5 rounded-lg bg-amber-500/10 p-2">
                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-400" />
                <p className="text-[10px] font-medium leading-tight text-amber-300">{t(isAccountTransfer ? 'pay_wallet_step_warn' : 'pay_step_warn')}</p>
              </div>
            </div>
            )}

            <div className="space-y-4">
              <Info label={isBinancePay ? t('bp_id_label') : t(isAccountTransfer ? 'pay_wallet_recipient' : 'pay_send', { method: method?.label ?? 'USDT' })}>
                {showQr && (
                  <div className="mb-3 flex flex-col items-center gap-2">
                    <div className="rounded-xl bg-white p-3 shadow">
                      <QRCodeSVG
                        value={qrValue}
                        size={168}
                        level={isBinancePay ? 'H' : 'M'}
                        marginSize={isBinancePay ? 4 : 0}
                        aria-label={qrValue}
                        imageSettings={
                          isBinancePay && paymentQr ? { src: '/binance-pay-logo.svg', height: 34, width: 34, excavate: true } : undefined
                        }
                      />
                    </div>
                    <p className="max-w-sm text-center text-xs text-muted-foreground">
                      {t(isBinancePay ? (paymentQr ? 'pay_scan_binance' : 'pay_scan_binance_id') : 'pay_scan_qr')}
                    </p>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <code className="flex-1 break-all rounded-lg border px-3 py-2 text-xs" translate="no">
                    {order.walletAddress || t('pay_notconfig')}
                  </code>
                  <button
                    onClick={() => copy(order.walletAddress ?? '', 'addr')}
                    disabled={!order.walletAddress?.trim()}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border hover:bg-secondary disabled:opacity-50"
                    aria-label={isBinancePay ? t('bp_copy_id') : t(isAccountTransfer ? 'pay_wallet_copy' : 'pay_track')}
                  >
                    {copied === 'addr' ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {isBinancePay ? t('bp_sub') : t(isAccountTransfer ? 'pay_wallet_hint' : 'pay_network', { net: method?.network ?? '', method: method?.label ?? '' })}
                </p>
              </Info>

              <Info label={t('pay_exact')}>
                <div className="flex items-center gap-2">
                  <CryptoIcon id={order.paymentMethod} className="h-8 w-8" />
                  <code className="flex-1 text-base font-bold text-gold" translate="no">
                    {waitingRate ? <Loader2 className="inline h-4 w-4 animate-spin" /> : `${exactAmount} ${exactSymbol}`}
                  </code>
                  <button
                    onClick={() => copy(exactAmount, 'amt')}
                    disabled={waitingRate}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-border hover:bg-secondary"
                    aria-label={t('pay_track')}
                  >
                    {copied === 'amt' ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              </Info>
              {isBinancePay && <BinancePayInstructions t={t} />}
            </div>
          </div>

          <div className="mt-6 flex items-start gap-2 rounded-lg p-3 text-xs text-amber-200/90">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{t(isBinancePay ? 'bp_warning' : isAccountTransfer ? 'pay_wallet_warning' : 'pay_warning')}</p>
          </div>
        </div>
      </div>

      {/* Right: confirm payment */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-2xl border border-border bg-card/90 p-6">
          <h3 className="text-lg font-bold">{t('pay_confirm')}</h3>

          <div className="mt-4 space-y-2">
            <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              <Zap className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{t(isAccountTransfer ? 'pay_wallet_review' : 'pay_auto')}</p>
            </div>
            {!isBinancePay && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{t(isAccountTransfer ? 'pay_wallet_fees' : 'pay_fees')}</p>
            </div>
            )}
          </div>

          {cancelled ? (
            <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">{t('pay_cancelled')}</div>
          ) : alreadySubmitted ? (
            <div className="mt-4 rounded-lg border border-gold/30 bg-gold/10 p-4 text-sm">
              <div className="flex items-center gap-2 font-semibold text-gold">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t('pay_waiting')}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{t(isAccountTransfer ? 'pay_wallet_waiting' : 'pay_waiting_sub')}</p>
            </div>
          ) : (
            <button
              onClick={submit}
              disabled={submitting}
              className="btn-shimmer glow-primary mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              {submitting ? t('pay_submitting') : t('pay_verify')}
            </button>
          )}

          <button
            onClick={() => router.push(`/track?q=${order.orderNumber}`)}
            className="mt-3 w-full rounded-xl border border-border bg-secondary/50 px-4 py-2.5 text-sm font-semibold hover:bg-secondary"
          >
            {t('pay_track')}
          </button>
        </div>
      </aside>
    </div>
  )
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-muted-foreground">{label}</p>
      {children}
    </div>
  )
}

function Step({ icon, num, text }: { icon: React.ReactNode; num: string; text: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-[10px] font-bold text-primary">
        {num}
      </span>
      <p className="text-[10px] leading-snug text-muted-foreground">{text}</p>
    </div>
  )
}
