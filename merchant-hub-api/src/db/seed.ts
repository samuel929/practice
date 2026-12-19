import { env } from '../config.js';
import { db } from './index.js';
import { merchants } from './schema.js';
import { hashPassword } from '../services/password.js';
if (env.NODE_ENV === 'production' || process.env.DEMO_SEED !== 'true') throw new Error('Demo seed requires a non-production database and DEMO_SEED=true');
const accounts = [
  { id: 'M-1001', businessName: 'Oak & Co. Retail', loginEmail: 'hello@oakandco.example', contactEmail: 'hello@oakandco.example', password: 'OakDemo2026!' },
  { id: 'M-1002', businessName: 'Maple Studio', loginEmail: 'hello@maplestudio.example', contactEmail: 'hello@maplestudio.example', password: 'MapleDemo2026!' },
];
for (const { password, ...account } of accounts) {
  await db.insert(merchants).values({ ...account, passwordHash: await hashPassword(password) }).onConflictDoNothing();
}
console.log('Demo merchants seeded (existing accounts were not overwritten).');
