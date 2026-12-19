import { db } from './index.js';
import { payments, paymentEvents, incidents } from './schema.js';
import { demoPayments, demoEvents, demoIncidents } from './demo-data.js';
async function seed() {
  // Atomic batch: foreign keys are inserted in dependency order.
  await db.batch([
    db.insert(payments).values(demoPayments).onConflictDoNothing(),
    db.insert(paymentEvents).values(demoEvents).onConflictDoNothing(),
    db.insert(incidents).values(demoIncidents).onConflictDoNothing(),
  ]);
  console.log('Trace demo data seeded. Existing rows left unchanged.');
}
seed().catch(() => { console.error('Seed failed. Check database configuration and migrations.'); process.exitCode=1; });
