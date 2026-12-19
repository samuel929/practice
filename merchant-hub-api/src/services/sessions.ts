import { randomBytes, createHash } from 'node:crypto';
import { eq } from 'drizzle-orm';
import type { Response } from 'express';
import { db } from '../db/index.js';
import { sessions } from '../db/schema.js';
import { env } from '../config.js';
export const COOKIE_NAME = 'merchant_session';
const cookieOptions = { httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/api' };
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
export const validToken = (token: unknown): token is string => typeof token === 'string' && /^[a-f0-9]{64}$/.test(token);
export async function createSession(merchantId: string) {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + env.SESSION_HOURS * 60 * 60 * 1000);
  await db.insert(sessions).values({ tokenHash: hashToken(token), merchantId, expiresAt });
  return { token, expiresAt };
}
export async function findSession(token: string) {
  const [session] = await db.select().from(sessions).where(eq(sessions.tokenHash, hashToken(token))).limit(1);
  return session;
}
export async function revokeSession(token: unknown) {
  if (validToken(token)) await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
}
export function setSessionCookie(res: Response, token: string) {
  // Browser session cookie; the database enforces the absolute expiration.
  res.cookie(COOKIE_NAME, token, cookieOptions);
}
export function clearSessionCookie(res: Response) { res.clearCookie(COOKIE_NAME, cookieOptions); }
