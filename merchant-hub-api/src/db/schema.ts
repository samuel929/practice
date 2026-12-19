import { pgTable, varchar, text, timestamp, index } from 'drizzle-orm/pg-core';

export const merchants = pgTable('merchants', {
  id: varchar('id', { length: 32 }).primaryKey(),
  businessName: varchar('business_name', { length: 120 }).notNull(),
  loginEmail: varchar('login_email', { length: 254 }).notNull().unique(),
  contactEmail: varchar('contact_email', { length: 254 }).notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const sessions = pgTable('sessions', {
  tokenHash: varchar('token_hash', { length: 64 }).primaryKey(),
  merchantId: varchar('merchant_id', { length: 32 }).notNull().references(() => merchants.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, table => [index('sessions_merchant_idx').on(table.merchantId), index('sessions_expiry_idx').on(table.expiresAt)]);
