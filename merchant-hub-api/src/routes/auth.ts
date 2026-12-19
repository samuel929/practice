import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { merchants } from '../db/schema.js';
import { loginSchema } from '../schemas/merchant.js';
import { dummyHash, verifyPassword } from '../services/password.js';
import { getMerchant } from '../services/merchants.js';
import { COOKIE_NAME, createSession, revokeSession, setSessionCookie, clearSessionCookie } from '../services/sessions.js';
import { requireAuth } from '../middleware/auth.js';
export const authRouter = Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false, skipSuccessfulRequests: true,
  message: { success: false, code: 'TOO_MANY_ATTEMPTS', message: 'Too many sign-in attempts. Try again later.' } });

authRouter.post('/login', loginLimiter, async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) { res.status(400).json({ success: false, code: 'VALIDATION_ERROR', message: 'Check the sign-in fields.', errors: result.error.flatten().fieldErrors }); return; }
  const [merchant] = await db.select({ id: merchants.id, passwordHash: merchants.passwordHash }).from(merchants).where(eq(merchants.loginEmail, result.data.email)).limit(1);
  const valid = await verifyPassword(result.data.password, merchant?.passwordHash ?? dummyHash);
  if (!merchant || !valid) { res.status(401).json({ success: false, code: 'INVALID_CREDENTIALS', message: 'Check your email and password and try again.' }); return; }
  const profile = await getMerchant(merchant.id);
  if (!profile) { res.status(401).json({ success: false, code: 'INVALID_CREDENTIALS', message: 'Check your email and password and try again.' }); return; }
  await revokeSession(req.cookies[COOKIE_NAME]);
  const session = await createSession(merchant.id);
  setSessionCookie(res, session.token);
  res.json({ success: true, message: 'Signed in successfully.', data: profile, expiresAt: session.expiresAt });
});
authRouter.get('/session', requireAuth, async (req, res) => {
  const profile = await getMerchant(req.auth!.merchantId);
  if (!profile) { clearSessionCookie(res); res.status(401).json({ success: false, code: 'SESSION_EXPIRED', message: 'Please sign in again.' }); return; }
  res.json({ success: true, data: profile, expiresAt: req.auth!.expiresAt });
});
authRouter.post('/logout', async (req, res) => {
  await revokeSession(req.cookies[COOKIE_NAME]);
  clearSessionCookie(res);
  res.json({ success: true, message: 'You are signed out.' });
});
