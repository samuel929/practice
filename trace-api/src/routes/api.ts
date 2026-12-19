import { Router } from 'express';
import { z } from 'zod';
import { investigate, paymentDto, releaseChecks, type Repository } from '../services/investigations.js';
const referenceSchema = z.string().trim().toUpperCase().regex(/^PAY-\d{6}$/);
const incidentSchema = z.string().trim().toUpperCase().regex(/^INC-\d{3,10}$/);
export function apiRouter(repo: Repository) {
  const router = Router();
  router.get('/health', async (_req, res) => {
    try { await repo.health(); res.json({ success:true, data:{database:'connected'} }); }
    catch { res.status(503).json({ success:false, code:'DATABASE_UNAVAILABLE', message:'Database unavailable' }); }
  });
  router.get('/payments', async (_req,res) => {
    res.json({success:true,data:(await repo.listPayments()).map(paymentDto)});
  });
  // Static search route must precede the parameter route.
  router.get('/payments/search', async (req,res) => {
    const parsed = referenceSchema.safeParse(req.query.reference);
    if (!parsed.success) { res.status(400).json({success:false,code:'INVALID_REFERENCE',message:'Enter a reference like PAY-000184'}); return; }
    const data = await investigate(repo, parsed.data);
    if (!data) { res.status(404).json({success:false,code:'PAYMENT_NOT_FOUND',message:'No payment found'}); return; }
    res.json({success:true,data});
  });
  router.get('/payments/:reference/events', async (req,res) => {
    const parsed = referenceSchema.safeParse(req.params.reference);
    if (!parsed.success) { res.status(400).json({success:false,code:'INVALID_REFERENCE',message:'Enter a reference like PAY-000184'}); return; }
    if (!await repo.findPayment(parsed.data)) { res.status(404).json({success:false,code:'PAYMENT_NOT_FOUND',message:'No payment found'}); return; }
    res.json({success:true,data:await repo.listEvents(parsed.data)});
  });
  router.get('/payments/:reference', async (req,res) => {
    const parsed = referenceSchema.safeParse(req.params.reference);
    if (!parsed.success) { res.status(400).json({success:false,code:'INVALID_REFERENCE',message:'Enter a reference like PAY-000184'}); return; }
    const data = await investigate(repo, parsed.data);
    if (!data) { res.status(404).json({success:false,code:'PAYMENT_NOT_FOUND',message:'No payment found'}); return; }
    res.json({success:true,data});
  });
  router.get('/incidents', async (_req,res) => { res.json({success:true,data:await repo.listIncidents()}); });
  router.get('/incidents/:id', async (req,res) => {
    const parsed = incidentSchema.safeParse(req.params.id);
    if (!parsed.success) { res.status(400).json({success:false,code:'INVALID_INCIDENT',message:'Enter an incident ID like INC-001'}); return; }
    const incident = await repo.findIncident(parsed.data);
    if (!incident) { res.status(404).json({success:false,code:'INCIDENT_NOT_FOUND',message:'No incident found'}); return; }
    const payment = await repo.findPayment(incident.paymentReference);
    res.json({success:true,data:{...incident,payment:payment ? paymentDto(payment) : null}});
  });
  router.get('/release-checks', async (_req,res) => { res.json({success:true,data:await releaseChecks(repo)}); });
  return router;
}
