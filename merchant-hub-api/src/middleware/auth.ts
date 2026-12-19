import type { Request, Response, NextFunction } from 'express';
import { COOKIE_NAME, clearSessionCookie, findSession, revokeSession, validToken } from '../services/sessions.js';
declare global {
  namespace Express {
    interface Request { auth?: { merchantId: string; expiresAt: Date } }
  }
}
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies[COOKIE_NAME];
  if (!validToken(token)) {
    res.status(401).json({ success: false, code: 'SIGN_IN_REQUIRED', message: 'Sign in to continue to your merchant profile.' }); return;
  }
  const session = await findSession(token);
  if (!session || session.expiresAt.getTime() <= Date.now()) {
    if (session) await revokeSession(token);
    clearSessionCookie(res);
    res.status(401).json({ success: false, code: 'SESSION_EXPIRED', message: 'Your session has expired. Please sign in again.' }); return;
  }
  req.auth = { merchantId: session.merchantId, expiresAt: session.expiresAt };
  next();
}
export function requireOwnership(req: Request, res: Response, next: NextFunction) {
  if (req.params.id !== req.auth?.merchantId) {
    res.status(403).json({ success: false, code: 'ACCESS_DENIED', message: 'You do not have permission to access this merchant profile.' }); return;
  }
  next();
}
