import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export function errorHandler(
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error('Error:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.path,
    method: req.method,
  });

  // Handle known operational errors
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
    });
  }

  // Handle Stripe errors
  if (err.name === 'StripeError' || (err as any).type?.startsWith('Stripe')) {
    const stripeErr = err as any;
    return res.status(stripeErr.statusCode || 500).json({
      error: 'Payment processing error',
      details: process.env.NODE_ENV === 'development' ? stripeErr.message : undefined,
    });
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Invalid token',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Token expired',
    });
  }

  // Handle validation errors
  if (err.name === 'ZodError') {
    return res.status(400).json({
      error: 'Validation error',
      details: (err as any).errors,
    });
  }

  // Handle database errors
  if ((err as any).code?.startsWith('23')) {
    // PostgreSQL constraint violations
    if ((err as any).code === '23505') {
      return res.status(409).json({
        error: 'Resource already exists',
      });
    }
    if ((err as any).code === '23503') {
      return res.status(400).json({
        error: 'Referenced resource not found',
      });
    }
  }

  // Generic server error
  return res.status(500).json({
    error: 'Internal server error',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
}
