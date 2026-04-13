import express       from 'express';
import cors          from 'cors';
import helmet        from 'helmet';
import morgan        from 'morgan';
import rateLimit     from 'express-rate-limit';
import dotenv        from 'dotenv';
import { connectDatabase } from './config/database';
import { logger }          from './utils/logger';
import authRoutes      from './routes/auth';
import pagesRoutes     from './routes/pages';
import marketingRoutes from './routes/marketing';
import instagramRoutes from './routes/instagram';
import webhookRoutes   from './routes/webhooks';
import tokenRoutes     from './routes/tokens';
import debugRoutes     from './routes/debug';

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(morgan('combined', { stream: { write: m => logger.http(m.trim()) } }));

// Raw body REQUIRED for HMAC-SHA256 webhook signature verification
app.use('/api/webhooks', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false }));

// ── Routes ──────────────────────────────────────────────────────────────────
app.get('/health', (_req, res) =>
  res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '1.0.0' })
);
app.use('/api/auth/facebook', authRoutes);
app.use('/api/pages',         pagesRoutes);
app.use('/api/marketing',     marketingRoutes);
app.use('/api/instagram',     instagramRoutes);
app.use('/api/webhooks',      webhookRoutes);
app.use('/api/tokens',        tokenRoutes);
app.use('/api/debug',         debugRoutes);

app.use((_req, res) => res.status(404).json({ error: { message: 'Route not found', code: 404 } }));

// ── Bootstrap ───────────────────────────────────────────────────────────────
(async () => {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      logger.info(`Server ready on port ${PORT} [${process.env.NODE_ENV}]`);
      logger.info(`Health: http://localhost:${PORT}/health`);
    });
  } catch (e) { logger.error('Startup failed', e); process.exit(1); }
})();

export default app;
