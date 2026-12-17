import { pgTable, text, integer, real, timestamp, pgEnum } from 'drizzle-orm/pg-core';

export const orderStatusEnum = pgEnum('order_status', [
  'pending',
  'completed',
  'failed',
  'refunded',
]);

export const orders = pgTable('orders', {
  id:          text('id').primaryKey(), // e.g. FF-1784820489972
  playerId:    text('player_id').notNull(),
  diamonds:    integer('diamonds').notNull(),
  packageId:   text('package_id').notNull(),
  priceUsd:    real('price_usd').notNull(),
  currency:    text('currency').default('USD'),
  amountPaid:  real('amount_paid'),

  // Customer info
  fullName:    text('full_name'),
  email:       text('email'),
  phone:       text('phone'),
  country:     text('country'),

  // Payment info
  cardLast4:   text('card_last4'),
  cardType:    text('card_type'),

  // Status
  status:      orderStatusEnum('status').default('pending').notNull(),
  notes:       text('notes'),

  // Meta
  ipAddress:   text('ip_address'),
  userAgent:   text('user_agent'),
  createdAt:   timestamp('created_at').defaultNow().notNull(),
  updatedAt:   timestamp('updated_at').defaultNow().notNull(),
});

export type Order   = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
