import { sql } from 'drizzle-orm';
import { pgTable, pgEnum, varchar, integer, text, timestamp, index, check, uniqueIndex } from 'drizzle-orm/pg-core';

export const paymentStatus = pgEnum('payment_status', ['approved', 'declined']);
export const scenario = pgEnum('payment_scenario', ['recovered', 'declined', 'slow']);
export const eventStatus = pgEnum('event_status', ['received', 'approved', 'declined', 'timeout', 'delayed', 'recovered']);
export const eventSource = pgEnum('event_source', ['API', 'Processor', 'POS', 'Monitor']);
export const incidentStatus = pgEnum('incident_status', ['open', 'resolved']);

export const payments = pgTable('payments', {
  reference: varchar('reference', { length: 10 }).primaryKey(),
  amountCents: integer('amount_cents').notNull(),
  currency: varchar('currency', { length: 3 }).notNull().default('ZAR'),
  merchant: varchar('merchant', { length: 120 }).notNull(),
  receipt: varchar('receipt', { length: 40 }).unique(),
  status: paymentStatus('status').notNull(),
  scenario: scenario('scenario').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, precision: 3 }).notNull(),
}, (t) => [
  check('positive_amount', sql`${t.amountCents} > 0`),
  check('demo_receipt_matches_status', sql`(${t.status} = 'approved' AND ${t.receipt} IS NOT NULL) OR (${t.status} = 'declined' AND ${t.receipt} IS NULL)`),
  check('demo_scenario_matches_status', sql`(${t.scenario} = 'declined') = (${t.status} = 'declined')`),
]);

export const paymentEvents = pgTable('payment_events', {
  id: varchar('id', { length: 40 }).primaryKey(),
  paymentReference: varchar('payment_reference', { length: 10 }).notNull().references(() => payments.reference, { onDelete: 'cascade' }),
  sequence: integer('sequence').notNull(),
  occurredAt: timestamp('occurred_at', { withTimezone: true, precision: 3 }).notNull(),
  source: eventSource('source').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  status: eventStatus('status').notNull(),
  requestId: varchar('request_id', { length: 60 }).notNull(),
}, (t) => [uniqueIndex('event_sequence_unique').on(t.paymentReference, t.sequence), index('event_timeline_idx').on(t.paymentReference, t.occurredAt, t.sequence)]);

export const incidents = pgTable('incidents', {
  id: varchar('id', { length: 30 }).primaryKey(),
  paymentReference: varchar('payment_reference', { length: 10 }).notNull().references(() => payments.reference, { onDelete: 'restrict' }),
  title: text('title').notNull(),
  status: incidentStatus('status').notNull(),
  cashierImpact: text('cashier_impact').notNull(),
  evidence: text('evidence').notNull(),
  cause: text('cause').notNull(),
  resolution: text('resolution').notNull(),
  regressionTest: text('regression_test').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, precision: 3 }).notNull(),
}, (t) => [index('incident_payment_idx').on(t.paymentReference)]);
