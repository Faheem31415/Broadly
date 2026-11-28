import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiRouter } from './routes/index.js';

export const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    // Allow configured FRONTEND_URL or any vercel.app preview domain for this project
    if (origin === env.FRONTEND_URL || origin.endsWith('.vercel.app') || origin.startsWith('http://localhost:')) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked origin: ${origin}`));
  },
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'x-refresh-token'],
}));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Public health checks (accessible both at /health and /api/health)
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api', apiRouter);
app.use(notFoundHandler);
app.use(errorHandler);
