import type { payments, paymentEvents, incidents } from './schema.js';
const date = (time: string) => new Date(`2026-12-11T${time}+02:00`);
export const demoPayments: (typeof payments.$inferInsert)[] = [
  { reference:'PAY-000184', amountCents:15050, currency:'ZAR', merchant:'Till demo', receipt:'REC-000184', status:'approved', scenario:'recovered', title:'Timeout after successful payment', description:'Cashier saw a timeout; payment was approved and the original receipt was recovered.', createdAt:date('10:42:00.000') },
  { reference:'PAY-000185', amountCents:24900, currency:'ZAR', merchant:'Till demo', receipt:null, status:'declined', scenario:'declined', title:'Payment declined', description:'Confirmed decline. Cart retained; no receipt issued.', createdAt:date('11:05:00.000') },
  { reference:'PAY-000186', amountCents:8900, currency:'ZAR', merchant:'Till demo', receipt:'REC-000186', status:'approved', scenario:'slow', title:'Slow payment approval', description:'Processor took 3.8 seconds to approve. Cashier remained in pending state.', createdAt:date('12:20:00.000') },
];
type Event = typeof paymentEvents.$inferInsert;
function event(n: number, sequence: number, time: string, source: Event['source'], title: string, description: string, status: Event['status'], request = 'A'): Event {
  return { id: `EVT-${n}-${sequence}`, paymentReference:`PAY-${String(n).padStart(6,'0')}`, sequence, occurredAt:date(time), source, title, description, status, requestId:`REQ-${n}-${request}` };
}
export const demoEvents: Event[] = [
  event(184,1,'10:42:00.000','API','Request received','Checkout submitted original attempt.','received'),
  event(184,2,'10:42:00.820','Processor','Payment approved','Processor approved 15,050 cents.','approved'),
  event(184,3,'10:42:00.940','API','Receipt persisted','One receipt stored: REC-000184.','approved'),
  event(184,4,'10:42:05.000','POS','Client timeout','Cashier did not receive the response.','timeout'),
  event(184,5,'10:42:12.100','API','Status lookup','Existing attempt queried by reference.','received','B'),
  event(184,6,'10:42:12.310','POS','Receipt recovered','Original receipt returned; no new charge.','recovered','B'),
  event(185,1,'11:05:00.000','API','Request received','Checkout submitted payment attempt.','received'),
  event(185,2,'11:05:00.620','Processor','Processor declined','Demo reason: insufficient funds.','declined'),
  event(185,3,'11:05:00.750','POS','Decline returned','Cashier notified; cart remains intact.','declined'),
  event(186,1,'12:20:00.000','API','Request received','Checkout submitted payment attempt.','received'),
  event(186,2,'12:20:02.000','Monitor','Slow response detected','Processing exceeded 2 s threshold.','delayed'),
  event(186,3,'12:20:03.800','Processor','Payment approved','Processor approved original attempt.','approved'),
  event(186,4,'12:20:03.950','POS','Receipt returned','Receipt REC-000186 shown to cashier.','approved'),
];
export const demoIncidents: (typeof incidents.$inferInsert)[] = [{
  id:'INC-001', paymentReference:'PAY-000184', title:'Successful payment with lost response', status:'resolved', createdAt:date('10:42:12.310'),
  cashierImpact:'Checkout showed a timeout at 10:42:05.000; cashier could not initially confirm payment.',
  evidence:'REQ-184-A: approved at 10:42:00.820; receipt persisted at 10:42:00.940. REQ-184-B: original receipt returned at 10:42:12.310.',
  cause:'Mock API committed the payment and receipt, then intentionally dropped the response.',
  resolution:'Check the original attempt by reference. Return its receipt and do not initiate another charge.',
  regressionTest:'E2E: approval + lost response → timeout → repeated status checks → one payment and one receipt.',
}];
