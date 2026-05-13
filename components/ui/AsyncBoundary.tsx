import { Suspense } from 'react';
import type { ReactNode } from 'react';
import { ErrorBoundary } from '../ErrorBoundary';

interface Props {
  children: ReactNode;
  pendingFallback?: ReactNode;
  errorFallback?: (error: Error, reset: () => void) => ReactNode;
}

const defaultPending = (
  <div className="flex items-center justify-center p-8 text-slate-500" role="status">
    <span className="animate-pulse">Loading…</span>
  </div>
);

/**
 * Convenience wrapper that gives a subtree both a Suspense boundary (for
 * lazy components / data) and an ErrorBoundary. Use when wrapping route
 * components or anything that might throw or be lazy-loaded.
 */
export function AsyncBoundary({ children, pendingFallback, errorFallback }: Props) {
  return (
    <ErrorBoundary fallback={errorFallback}>
      <Suspense fallback={pendingFallback ?? defaultPending}>{children}</Suspense>
    </ErrorBoundary>
  );
}
