import type { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Throwable HTTP error. Caught by errorHandler middleware and serialized as
 * `{ error: message, details? }`. Use the named factories below in routes —
 * they read better than `throw new ApiError(404, 'X')`.
 */
export class ApiError extends Error {
  readonly statusCode: number;
  readonly details?: unknown;
  readonly isOperational = true;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const badRequest = (message: string, details?: unknown) =>
  new ApiError(400, message, details);
export const unauthorized = (message = 'Authentication required') =>
  new ApiError(401, message);
export const forbidden = (message = 'Forbidden') => new ApiError(403, message);
export const notFound = (message = 'Not found') => new ApiError(404, message);
export const conflict = (message: string) => new ApiError(409, message);
export const tooManyRequests = (message: string, details?: unknown) =>
  new ApiError(429, message, details);

/**
 * Wrap an async route handler so thrown errors / rejected promises propagate
 * to errorHandler instead of crashing or being swallowed.
 *
 * Usage:
 *   router.get('/x', asyncHandler(async (req, res) => { ... }));
 */
export function asyncHandler<R extends Request = Request>(
  fn: (req: R, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req as R, res, next)).catch(next);
  };
}
