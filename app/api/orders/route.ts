import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { orders, NewOrder } from '@/db/schemas/orders';
import { desc, eq, like, or, sql } from 'drizzle-orm';
import { isBotUA } from '@/lib/anti-bot';

/* ─── POST: create or update an order (public — called from checkout flow) ─── */
export async function POST(req: NextRequest) {
  try {
    // Anti-Bot check
    if (isBotUA(req.headers.get('user-agent'))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json() as Partial<NewOrder> & { id?: string };

    if (!body.playerId || !body.diamonds || !body.packageId || body.priceUsd === undefined) {
      return NextResponse.json({ error: 'missing required fields' }, { status: 400 });
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
            || req.headers.get('x-real-ip')
            || null;
    const ua = req.headers.get('user-agent') || null;

    const orderId = body.id || `FF-${Date.now()}`;

    const record: NewOrder = {
      id:         orderId,
      playerId:   body.playerId,
      diamonds:   body.diamonds,
      packageId:  body.packageId,
      priceUsd:   body.priceUsd,
      currency:   body.currency   ?? 'USD',
      amountPaid: body.amountPaid ?? null,
      fullName:   body.fullName   ?? null,
      email:      body.email      ?? null,
      phone:      body.phone      ?? null,
      country:    body.country    ?? null,
      cardLast4:  body.cardLast4  ?? null,
      cardType:   body.cardType   ?? null,
      status:     body.status     ?? 'pending',
      notes:      body.notes      ?? null,
      ipAddress:  ip,
      userAgent:  ua,
    };

    await db
      .insert(orders)
      .values(record)
      .onConflictDoUpdate({
        target: orders.id,
        set: {
          status:    record.status,
          fullName:  record.fullName,
          email:     record.email,
          phone:     record.phone,
          country:   record.country,
          cardLast4: record.cardLast4,
          cardType:  record.cardType,
          notes:     record.notes,
          updatedAt: new Date(),
        },
      });

    return NextResponse.json({ success: true, orderId });
  } catch (err) {
    console.error('orders POST error:', err);
    return NextResponse.json({ error: 'internal error' }, { status: 500 });
  }
}

/* ─── GET: list orders — protected by middleware JWT ─── */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const page   = Math.max(1, parseInt(searchParams.get('page')  || '1'));
  const limit  = Math.min(100, parseInt(searchParams.get('limit') || '50'));
  const offset = (page - 1) * limit;
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';

  const conditions = [];
  if (search) {
    conditions.push(
      or(
        like(orders.playerId, `%${search}%`),
        like(orders.fullName,  `%${search}%`),
        like(orders.email,     `%${search}%`),
        like(orders.phone,     `%${search}%`),
        like(orders.id,        `%${search}%`),
      )
    );
  }
  if (status) {
    conditions.push(eq(orders.status, status as 'pending' | 'completed' | 'failed' | 'refunded'));
  }

  const whereClause = conditions.length > 0
    ? conditions.reduce((a, b) => sql`${a} AND ${b}`)
    : undefined;

  const [rows, countRows] = await Promise.all([
    whereClause
      ? db.select().from(orders).where(whereClause).orderBy(desc(orders.createdAt)).limit(limit).offset(offset)
      : db.select().from(orders).orderBy(desc(orders.createdAt)).limit(limit).offset(offset),
    whereClause
      ? db.select({ count: sql<number>`count(*)` }).from(orders).where(whereClause)
      : db.select({ count: sql<number>`count(*)` }).from(orders),
  ]);

  const total = Number(countRows[0]?.count || 0);

  return NextResponse.json({ orders: rows, total, page, limit, pages: Math.ceil(total / limit) });
}

/* ─── PATCH: update order status — protected by middleware JWT ─── */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json() as { id: string; status: string; notes?: string };
    if (!body.id || !body.status) {
      return NextResponse.json({ error: 'missing id or status' }, { status: 400 });
    }

    await db.update(orders)
      .set({ status: body.status as 'pending' | 'completed' | 'failed' | 'refunded', notes: body.notes ?? null, updatedAt: new Date() })
      .where(eq(orders.id, body.id));

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('orders PATCH error:', err);
    return NextResponse.json({ error: 'internal error' }, { status: 500 });
  }
}
