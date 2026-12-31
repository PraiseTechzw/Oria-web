import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering issue occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('ORIA ErrorBoundary caught error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--oria-bg)] text-[var(--oria-text-primary)] flex items-center justify-center p-6">
          <div className="oria-raised-lg rounded-[32px] p-8 max-w-md w-full text-center space-y-5">
            <div className="oria-inset h-14 w-14 rounded-full mx-auto flex items-center justify-center text-[var(--oria-error)]">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-[30px] font-semibold leading-tight">
                Something interrupted the sanctuary
              </h1>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--oria-text-secondary)]">
                Your saved bookmarks, highlights, notes, and offline Bibles are safe on this device.
              </p>
              {this.state.message && (
                <p className="mt-3 oria-inset rounded-xl px-3.5 py-2 text-[12px] text-[var(--oria-text-tertiary)] break-words">
                  {this.state.message}
                </p>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="oria-raised-sm rounded-full px-5 py-2.5 text-[13.5px] font-semibold text-[var(--oria-text-primary)] cursor-pointer oria-pressable"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="bg-[var(--oria-accent)] text-[var(--oria-on-accent)] rounded-full px-5 py-2.5 text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-[0.98]"
              >
                <RefreshCw className="w-4 h-4" />
                Reload App
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
