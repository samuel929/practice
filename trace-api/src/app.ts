import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { randomUUID } from 'node:crypto';
import { apiRouter } from './routes/api.js';
import type { Repository } from './services/investigations.js';
export function createApp(repo: Repository, options: { origin?: string; rateLimit?: boolean } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({origin:options.origin ?? 'http://localhost:5173', methods:['GET','OPTIONS']}));
  app.use((_req,res,next) => { res.setHeader('X-Request-ID',randomUUID()); res.setHeader('Cache-Control','no-store'); next(); });
  if (options.rateLimit !== false) app.use('/api',rateLimit({windowMs:60_000,limit:120,standardHeaders:'draft-7',legacyHeaders:false,message:{success:false,code:'RATE_LIMITED',message:'Too many requests. Try again shortly.'}}));
  app.use('/api',apiRouter(repo));
  app.use((_req,res) => { res.status(404).json({success:false,code:'ROUTE_NOT_FOUND',message:'Endpoint not found'}); });
  const errorHandler: ErrorRequestHandler = (err,_req,res,next) => {
    if (res.headersSent) { next(err); return; }
    // Do not log raw database errors, headers, request payloads or secrets.
    console.error('API request failed', {requestId:res.getHeader('X-Request-ID')});
    res.status(500).json({success:false,code:'INTERNAL_ERROR',message:'Unable to complete the request. Please try again.'});
  };
  app.use(errorHandler);
  return app;
}
