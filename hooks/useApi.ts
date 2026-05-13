import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseApiResult<TData, TArgs extends unknown[]> {
  data: TData | null;
  error: Error | null;
  isLoading: boolean;
  /** Call manually; returns the data or throws. Aborts any in-flight call. */
  execute: (...args: TArgs) => Promise<TData>;
  /** Reset to initial state (clears data + error). */
  reset: () => void;
}

export interface UseApiOptions<TData, TArgs extends unknown[]> {
  /** If true, runs `execute(...initialArgs)` once on mount. Default: false. */
  immediate?: boolean;
  initialArgs?: TArgs;
  initialData?: TData;
  /** Called on success. Useful for toasts / navigation. */
  onSuccess?: (data: TData) => void;
  onError?: (err: Error) => void;
}

/**
 * Generic async-call hook that gives every component the same loading/error
 * shape so we don't reinvent try/catch + setState in every place we call the
 * backend. The wrapped function receives an AbortSignal as its last argument
 * and may pass it through to fetch — we abort on unmount and on re-execute.
 */
export function useApi<TData, TArgs extends unknown[] = []>(
  fn: (...args: [...TArgs, AbortSignal]) => Promise<TData>,
  opts: UseApiOptions<TData, TArgs> = {},
): UseApiResult<TData, TArgs> {
  const [data, setData] = useState<TData | null>(opts.initialData ?? null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(opts.immediate));
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  const execute = useCallback(
    async (...args: TArgs): Promise<TData> => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (mountedRef.current) {
        setIsLoading(true);
        setError(null);
      }

      try {
        const result = await fn(...args, controller.signal);
        if (!mountedRef.current || controller.signal.aborted) return result;
        setData(result);
        opts.onSuccess?.(result);
        return result;
      } catch (err) {
        if (controller.signal.aborted) {
          throw err;
        }
        const wrapped = err instanceof Error ? err : new Error(String(err));
        if (mountedRef.current) setError(wrapped);
        opts.onError?.(wrapped);
        throw wrapped;
      } finally {
        if (mountedRef.current && !controller.signal.aborted) {
          setIsLoading(false);
        }
      }
      // We intentionally do not depend on opts callbacks — callers re-create
      // them every render and re-running the effect would cancel valid calls.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [fn],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setData(opts.initialData ?? null);
    setError(null);
    setIsLoading(false);
  }, [opts.initialData]);

  useEffect(() => {
    mountedRef.current = true;
    if (opts.immediate) {
      execute(...((opts.initialArgs ?? []) as TArgs)).catch(() => {
        // surfaced via state.error already
      });
    }
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
    // Only run on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, error, isLoading, execute, reset };
}
