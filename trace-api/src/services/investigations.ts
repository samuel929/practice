import type { payments, paymentEvents, incidents } from '../db/schema.js';
export type Payment = typeof payments.$inferSelect;
export type PaymentEvent = typeof paymentEvents.$inferSelect;
export type Incident = typeof incidents.$inferSelect;
export interface Repository {
  listPayments(): Promise<Payment[]>;
  findPayment(reference: string): Promise<Payment | undefined>;
  listEvents(reference: string): Promise<PaymentEvent[]>;
  listIncidents(): Promise<Incident[]>;
  findIncident(id: string): Promise<Incident | undefined>;
  health(): Promise<void>;
}
export function paymentDto(p: Payment) {
  return { ...p, amount: (p.amountCents / 100).toFixed(2), timeZone: 'Africa/Johannesburg' };
}
export async function investigate(repo: Repository, reference: string) {
  const payment = await repo.findPayment(reference);
  if (!payment) return null;
  const [events, incidents] = await Promise.all([repo.listEvents(reference), repo.listIncidents()]);
  return { ...paymentDto(payment), events, incidentIds: incidents.filter(i => i.paymentReference === reference).map(i => i.id) };
}
export async function releaseChecks(repo: Repository) {
  const [recovered, declined, slow] = await Promise.all(['PAY-000184','PAY-000185','PAY-000186'].map(ref => investigate(repo, ref)));
  const count = (p: typeof recovered, title: string) => p?.events.filter(e => e.title === title).length ?? 0;
  const checks = [
    { id:'CHK-001', title:'Recovered receipt after timeout', passed: recovered?.status === 'approved' && !!recovered.receipt && count(recovered,'Payment approved') === 1 && count(recovered,'Receipt persisted') === 1 && count(recovered,'Client timeout') === 1 && count(recovered,'Receipt recovered') === 1 },
    { id:'CHK-002', title:'Declined payment has no receipt', passed: declined?.status === 'declined' && declined.receipt === null && count(declined,'Processor declined') === 1 && count(declined,'Decline returned') === 1 },
    { id:'CHK-003', title:'Slow approval preserves original attempt', passed: slow?.status === 'approved' && !!slow.receipt && count(slow,'Slow response detected') === 1 && count(slow,'Payment approved') === 1 && count(slow,'Receipt returned') === 1 && new Set(slow?.events.map(e => e.requestId)).size === 1 },
  ];
  return checks.map(({passed,...check}) => ({...check, status:passed ? 'passed' : 'failed', kind:'fixture_integrity'}));
}
