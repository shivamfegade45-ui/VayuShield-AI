/** @module components/ErrorBoundary — Root React error boundary providing a calm recovery screen. */
import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

/**
 * Root React Error Boundary that isolates unexpected runtime rendering
 * failures and provides a calm medical-tech recovery screen instead of a blank page.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected rendering error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    if (process.env.NODE_ENV !== 'production') {
      console.error('VayuShield ErrorBoundary caught:', error, errorInfo);
    }
  }

  private handleReload = (): void => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#090D16] flex items-center justify-center px-4 py-12 text-[#0F172A] dark:text-slate-100">
        <div
          role="alert"
          aria-live="assertive"
          className="w-full max-w-md rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7 space-y-4"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#FECDD3] dark:border-rose-800 bg-[#FFF1F2] dark:bg-rose-950/60">
              <AlertTriangle
                className="h-5 w-5 text-[#9F1239] dark:text-rose-400"
                aria-hidden="true"
              />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-[#0F172A] dark:text-slate-50">
                VayuShield AI encountered an unexpected issue
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed">
                Your saved preferences and checklists remain intact. Reload the dashboard to restore live air quality monitoring.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60 px-3.5 py-2.5 text-xs font-mono text-[#475569] dark:text-slate-400 break-words">
            {this.state.errorMessage}
          </div>

          <button
            type="button"
            onClick={this.handleReload}
            aria-label="Reload VayuShield AI application"
            className="inline-flex w-full min-h-10 items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#0F766E] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reload Dashboard</span>
          </button>
        </div>
      </div>
    );
  }
}
