import 'dotenv/config';
import { z } from 'zod';
export const env = z.object({
  DATABASE_URL: z.string().min(1),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  FRONTEND_ORIGIN: z.url().refine(value => { const u = new URL(value); return ['http:', 'https:'].includes(u.protocol) && u.origin === value; }, 'Use a complete origin without a trailing slash'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  SESSION_HOURS: z.coerce.number().int().min(1).max(168).default(8),
}).parse(process.env);
if (env.NODE_ENV === 'production' && !env.FRONTEND_ORIGIN.startsWith('https://')) throw new Error('Production requires HTTPS frontend origin');
