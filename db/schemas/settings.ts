import { pgTable, text, timestamp } from 'drizzle-orm/pg-core';

// key-value store for all site settings + admin password
export const settings = pgTable('settings', {
  key:       text('key').primaryKey(),
  value:     text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
