import { asc, eq, sql } from 'drizzle-orm';
import { db } from './index.js';
import { payments, paymentEvents, incidents } from './schema.js';
import type { Repository } from '../services/investigations.js';
export const repository: Repository = {
  listPayments: () => db.select().from(payments).orderBy(asc(payments.reference)),
  async findPayment(reference) { const [row] = await db.select().from(payments).where(eq(payments.reference, reference)).limit(1); return row; },
  listEvents: reference => db.select().from(paymentEvents).where(eq(paymentEvents.paymentReference, reference)).orderBy(asc(paymentEvents.occurredAt), asc(paymentEvents.sequence)),
  listIncidents: () => db.select().from(incidents).orderBy(asc(incidents.id)),
  async findIncident(id) { const [row] = await db.select().from(incidents).where(eq(incidents.id, id)).limit(1); return row; },
  async health() { await db.execute(sql`select 1`); },
};
