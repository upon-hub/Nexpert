import { Request, Response, NextFunction } from 'express';

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();

  // Log request
  if (process.env.NODE_ENV === 'development') {
    console.log(`→ ${req.method} ${req.path}`);
  }

  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logLevel = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';

    const logMessage = `← ${req.method} ${req.path} ${res.statusCode} ${duration}ms`;

    if (process.env.NODE_ENV === 'development') {
      console.log(logMessage);
    } else if (logLevel === 'error' || logLevel === 'warn') {
      console.log(logMessage);
    }
  });

  next();
}
