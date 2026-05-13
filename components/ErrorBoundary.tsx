import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Custom fallback. Receives the error and a `reset()` callback. */
  fallback?: (error: Error, reset: () => void) => ReactNode;
  /** Called on error. Useful for Sentry / logging. */
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface State {
  error: Error | null;
}

const initialState: State = { error: null };

/**
 * Crash boundary. Without this, a single component that throws during render
 * unmounts the whole React tree. Wrap views or risky subtrees so the rest of
 * the page keeps working.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = initialState;

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info);
    if (process.env.NODE_ENV !== 'production') {
      console.error('Caught by ErrorBoundary:', error, info);
    }
  }

  reset = (): void => this.setState(initialState);

  render() {
    if (this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.reset);
      }
      return (
        <div role="alert" className="p-6 bg-rose-50 border border-rose-200 rounded-2xl">
          <h2 className="text-lg font-semibold text-rose-800 mb-2">Something went wrong</h2>
          <p className="text-sm text-rose-700 mb-3">{this.state.error.message}</p>
          <button
            onClick={this.reset}
            className="px-4 py-2 bg-rose-600 text-white rounded-xl text-sm hover:bg-rose-700"
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
