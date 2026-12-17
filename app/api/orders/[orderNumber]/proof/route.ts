import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/db'
import { orders } from '@/db/schemas'
import { eq } from 'drizzle-orm'
import { sendTelegram, sendTelegramPhoto, buildPaymentProofMessage } from '@/lib/telegram'

const schema = z.object({
  // Optional: payments are detected automatically, so the customer no longer enters a tx id.
  txId: z.string().max(120).optional().nullable(),
  proofUrl: z
    .string()
    .max(6_000_000)
    .regex(/^data:image\/(png|jpe?g|webp|gif);base64,.+$/i, 'Invalid proof image')
    .optional()
    .nullable(),
  // Amount the customer saw in the chosen coin, e.g. "0.00002930 BTC" (informational).
  cryptoAmount: z.string().max(40).optional().nullable(),
})

// Customer submits payment proof: tx id + optional proof (data URL / link) -> review
export async function POST(req: NextRequest, { params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params
  const body = await req.json().catch(() => ({}))
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
  }

  const order = (await db.select().from(orders).where(eq(orders.orderNumber, orderNumber)).limit(1))[0]
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  if (order.status !== 'pending_payment' && order.status !== 'payment_review') {
    return NextResponse.json({ error: 'Order can no longer be updated' }, { status: 409 })
  }

  const updated = (
    await db
      .update(orders)
      .set({
        txId: parsed.data.txId || order.txId || null,
        proofUrl: parsed.data.proofUrl || order.proofUrl || null,
        status: 'payment_review',
        updatedAt: new Date(),
      })
      .where(eq(orders.orderNumber, orderNumber))
      .returning()
  )[0]

  // Notify the team on Telegram so they can confirm the payment.
  const message = buildPaymentProofMessage({
    orderNumber: updated.orderNumber,
    diamonds: updated.diamonds,
    playerUid: updated.playerUid,
    server: updated.server,
    amountUsd: String(updated.amountUsd),
    amountUsdt: String(updated.amountUsdt),
    paymentMethod: updated.paymentMethod,
    cryptoAmount: parsed.data.cryptoAmount,
    walletAddress: updated.walletAddress,
    txId: parsed.data.txId || 'Auto (no TX ID provided)',
    email: updated.email,
    country: updated.country,
    phone: updated.phone,
    hasProof: !!parsed.data.proofUrl,
  })
  if (parsed.data.proofUrl) await sendTelegramPhoto(parsed.data.proofUrl, message)
  else await sendTelegram(message)

  return NextResponse.json({ order: updated })
}
