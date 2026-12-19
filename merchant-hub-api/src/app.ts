import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config.js';
import { authRouter } from './routes/auth.js';
import { merchantRouter } from './routes/merchants.js';
export const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: env.FRONTEND_ORIGIN, credentials: true }));
app.use('/api', (_req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });
// Reject cross-origin browser mutations, including login CSRF. Non-browser clients may omit Origin.
app.use('/api', (req, res, next) => {
  const origin = req.get('Origin');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && origin !== undefined && origin !== env.FRONTEND_ORIGIN) {
    res.status(403).json({ success: false, code: 'ORIGIN_DENIED', message: 'Request origin is not allowed.' }); return;
  }
  next();
});
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());
app.get('/api/health', (_req, res) => { res.json({ success: true, message: 'Merchant Hub API is running.' }); });
app.use('/api/auth', authRouter);
app.use('/api/merchants', merchantRouter);
app.use((_req, res) => { res.status(404).json({ success: false, code: 'NOT_FOUND', message: 'Endpoint not found.' }); });
const handleError: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) { next(error); return; }
  if (error?.type === 'entity.parse.failed' || error?.type === 'entity.too.large') {
    const tooLarge = error.type === 'entity.too.large';
    res.status(tooLarge ? 413 : 400).json({ success: false, code: tooLarge ? 'PAYLOAD_TOO_LARGE' : 'INVALID_JSON', message: tooLarge ? 'Request is too large.' : 'Invalid JSON request.' }); return;
  }
  // Do not log request bodies, credentials or database query parameters.
  console.error('Unhandled API error', { name: error instanceof Error ? error.name : 'UnknownError' });
  res.status(500).json({ success: false, code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' });
};
app.use(handleError);
