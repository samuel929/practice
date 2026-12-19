import { Router, type Request, type Response } from 'express';
import { requireAuth, requireOwnership } from '../middleware/auth.js';
import { updateProfileSchema } from '../schemas/merchant.js';
import { getMerchant, updateMerchant } from '../services/merchants.js';
export const merchantRouter = Router();
merchantRouter.use(requireAuth);
async function getProfile(req: Request, res: Response) {
  const merchant = await getMerchant(req.auth!.merchantId);
  if (!merchant) { res.status(404).json({ success: false, code: 'MERCHANT_NOT_FOUND', message: 'Merchant not found.' }); return; }
  res.json({ success: true, data: merchant });
}
async function patchProfile(req: Request, res: Response) {
  const result = updateProfileSchema.safeParse(req.body);
  if (!result.success) { res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: 'Check the business details.', errors: result.error.flatten().fieldErrors }); return; }
  const merchant = await updateMerchant(req.auth!.merchantId, result.data);
  if (!merchant) { res.status(404).json({ success: false, code: 'MERCHANT_NOT_FOUND', message: 'Merchant not found.' }); return; }
  res.json({ success: true, code: 'PROFILE_UPDATED', message: 'Your changes have been saved successfully.', data: merchant });
}
merchantRouter.get('/me', getProfile);
merchantRouter.patch('/me', patchProfile);
merchantRouter.get('/:id', requireOwnership, getProfile);
merchantRouter.patch('/:id', requireOwnership, patchProfile);
