import { Request, Response, NextFunction } from 'express';
import { NotFoundError, ValidationError } from '../services/product.service';

// Centralized error handler — must be registered LAST in app.ts, after
// all routes. Express identifies error-handling middleware by the
// 4-parameter signature; dropping any of these breaks that detection.
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log the full error server-side for debugging — this is the one
  // place it's safe to see the stack trace, since it never leaves
  // the server.
  console.error(`[ERROR] ${req.method} ${req.originalUrl} - ${err}`);

  if (err instanceof NotFoundError) {
    res.status(404).json({ error: err.message });
    return;
  }

  if (err instanceof ValidationError) {
    res.status(400).json({ error: err.message });
    return;
  }

  // Anything unexpected — never leak err.stack or err.message details
  // that might reveal internals (file paths, DB errors, etc.) to the
  // client. Generic message only.
  res.status(500).json({ error: 'Internal server error' });
}