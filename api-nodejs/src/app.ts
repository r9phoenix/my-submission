import express, { Application, Request, Response } from 'express';
import dotenv from 'dotenv';

import { requestLogger } from './middleware/logger.middleware';
import { authMiddleware } from './middleware/auth.middleware';
import { errorHandler } from './middleware/error.middleware';
import productRoutes from './routes/product.routes';
import cors from 'cors';

dotenv.config();

const app: Application = express();

// Parse JSON bodies — must come before any middleware/route that
// reads req.body.
app.use(express.json());
app.use(cors({ origin: 'http://localhost:3000' }));
// Logs every request/response, regardless of auth outcome — placed
// before authMiddleware so rejected (401) requests are still logged.
app.use(requestLogger);

// Health check — intentionally OUTSIDE the /api/products router group,
// so it's never gated by JWT. Used by PM2/uptime checks.
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// All product routes require a valid JWT. Auth runs before validation
// and before the controller ever sees the request.
app.use('/api/products', authMiddleware, productRoutes);

// Catch-all 404 — anything not matched by a route above.
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// Centralized error handler — MUST be last. Catches thrown errors
// from any controller/middleware via next(err), and never leaks
// stack traces to the client.
app.use(errorHandler);

export default app;