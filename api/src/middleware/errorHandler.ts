import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../lib/apiError.js';

/**
 * @deprecated Use `ApiError` from `lib/apiError.ts`. Kept as an alias so any
 * existing callers / external imports don't break.
 */
export const AppError = ApiError;

export function errorHandler(
  err: Error | ApiError,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error('Error:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.path,
    method: req.method,
  });

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.errors,
    });
  }

  if (err.name === 'StripeError' || (err as any).type?.startsWith('Stripe')) {
    const stripeErr = err as any;
    return res.status(stripeErr.statusCode || 500).json({
      error: 'Payment processing error',
      details: process.env.NODE_ENV === 'development' ? stripeErr.message : undefined,
    });
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Token expired' });
  }

  // PostgreSQL constraint violations.
  const pgCode = (err as any).code;
  if (typeof pgCode === 'string' && pgCode.startsWith('23')) {
    if (pgCode === '23505') {
      return res.status(409).json({ error: 'Resource already exists' });
    }
    if (pgCode === '23503') {
      return res.status(400).json({ error: 'Referenced resource not found' });
    }
  }

  return res.status(500).json({
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
}
