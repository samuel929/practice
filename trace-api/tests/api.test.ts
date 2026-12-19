import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { demoPayments, demoEvents, demoIncidents } from '../src/db/demo-data.js';
import type { Repository, Payment, PaymentEvent, Incident } from '../src/services/investigations.js';
const payments: Payment[] = demoPayments.map(p => ({...p, currency:p.currency ?? 'ZAR', receipt:p.receipt ?? null}));
const events: PaymentEvent[] = demoEvents;
const incidents: Incident[] = demoIncidents;
const repo: Repository = {
  listPayments: async () => payments,
  findPayment: async reference => payments.find(p => p.reference === reference),
  listEvents: async reference => events.filter(e => e.paymentReference === reference),
  listIncidents: async () => incidents,
  findIncident: async id => incidents.find(i => i.id === id),
  health: async () => {},
};
const app = createApp(repo,{rateLimit:false});
describe('Trace API', () => {
  it('lists three demo cases', async () => { const r = await request(app).get('/api/payments'); expect(r.status).toBe(200); expect(r.body.data).toHaveLength(3); });
  it('recovers the original receipt on repeated lookups', async () => {
    const a = await request(app).get('/api/payments/search?reference=pay-000184');
    const b = await request(app).get('/api/payments/PAY-000184');
    expect(a.status).toBe(200); expect(a.body).toEqual(b.body);
    expect(a.body.data).toMatchObject({status:'approved',scenario:'recovered',amountCents:15050,receipt:'REC-000184',incidentIds:['INC-001']});
    expect(a.body.data.events.map((e: PaymentEvent) => e.status)).toEqual(['received','approved','approved','timeout','received','recovered']);
    expect(payments).toHaveLength(3);
  });
  it('returns a declined outcome without a receipt as a successful investigation', async () => { const r = await request(app).get('/api/payments/PAY-000185'); expect(r.status).toBe(200); expect(r.body.data).toMatchObject({status:'declined',receipt:null}); expect(r.body.data.events).toHaveLength(3); });
  it('preserves slow scenario and final approval', async () => { const r = await request(app).get('/api/payments/PAY-000186'); expect(r.body.data).toMatchObject({status:'approved',scenario:'slow'}); expect(r.body.data.events).toHaveLength(4); });
  it('returns event times in chronological order in UTC', async () => { const r = await request(app).get('/api/payments/PAY-000184/events'); const times = r.body.data.map((e: {occurredAt:string}) => e.occurredAt); expect(times[0]).toBe('2026-12-11T08:42:00.000Z'); expect(times).toEqual([...times].sort()); });
  it('returns incident with payment details', async () => { const r = await request(app).get('/api/incidents/INC-001'); expect(r.status).toBe(200); expect(r.body.data.payment.receipt).toBe('REC-000184'); });
  it('returns 404 for a valid unknown reference', async () => { const r = await request(app).get('/api/payments/search?reference=PAY-999999'); expect(r.status).toBe(404); expect(r.body.code).toBe('PAYMENT_NOT_FOUND'); });
  it('rejects malformed and repeated reference parameters', async () => { for (const path of ['/api/payments/search','/api/payments/search?reference=bad','/api/payments/search?reference=PAY-000184&reference=PAY-000185']) { expect((await request(app).get(path)).status).toBe(400); } });
  it('returns fixture checks', async () => { const r = await request(app).get('/api/release-checks'); expect(r.body.data.map((c: {status:string}) => c.status)).toEqual(['passed','passed','passed']); });
  it('hides internal errors', async () => { const spy = vi.spyOn(console,'error').mockImplementation(() => {}); try { const broken = createApp({...repo,findPayment:async () => {throw new Error('secret connection string');}},{rateLimit:false}); const r = await request(broken).get('/api/payments/PAY-000184'); expect(r.status).toBe(500); expect(r.body.code).toBe('INTERNAL_ERROR'); expect(r.text).not.toContain('secret'); } finally { spy.mockRestore(); } });
  it('reports database failure on health check', async () => { const broken = createApp({...repo,health:async () => {throw new Error('offline');}},{rateLimit:false}); expect((await request(broken).get('/api/health')).status).toBe(503); });
});
