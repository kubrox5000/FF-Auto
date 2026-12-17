import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { orders } from '@/db/schemas/orders';
import { eq, or } from 'drizzle-orm';

/* Public endpoint — returns only safe fields (no card details, no IP) */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = (searchParams.get('q') || '').trim();

  if (!query || query.length < 3) {
    return NextResponse.json({ error: 'invalid_query' }, { status: 400 });
  }

  try {
    // search by order ID or player ID
    const rows = await db
      .select({
        id:        orders.id,
        playerId:  orders.playerId,
        diamonds:  orders.diamonds,
        packageId: orders.packageId,
        status:    orders.status,
        currency:  orders.currency,
        amountPaid: orders.amountPaid,
        priceUsd:  orders.priceUsd,
        fullName:  orders.fullName,
        notes:     orders.notes,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
      })
      .from(orders)
      .where(
        or(
          eq(orders.id,       query),
          eq(orders.playerId, query),
        )
      )
      .limit(10);

    if (rows.length === 0) {
      return NextResponse.json({ found: false });
    }

    return NextResponse.json({ found: true, orders: rows });
  } catch (err) {
    console.error('track GET error:', err);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}
