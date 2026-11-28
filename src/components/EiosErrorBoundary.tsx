import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface EiosErrorBoundaryProps {
  scopeLabel?: string;
  onReset?: () => void;
  children: React.ReactNode;
}

interface EiosErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class EiosErrorBoundary extends React.Component<
  EiosErrorBoundaryProps,
  EiosErrorBoundaryState
> {
  constructor(props: EiosErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): EiosErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering failure in this module.',
    };
  }

  componentDidCatch(error: Error) {
    console.error(`[EIOS ErrorBoundary:${this.props.scopeLabel || 'App'}]`, error);
  }

  private handleRecover = () => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="my-6 rounded-lg border border-red-200 dark:border-red-900/60 bg-white dark:bg-slate-900 p-6 max-w-2xl mx-auto shadow-xs space-y-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h2 className="font-serif-editorial text-lg font-semibold text-slate-900 dark:text-slate-100">
                {this.props.scopeLabel
                  ? `${this.props.scopeLabel} encountered a rendering error`
                  : 'This EIOS view encountered an unexpected error'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Other EIOS sections and saved data remain unaffected. You can retry loading this
                module or return to the Home Gateway.
              </p>
              <div className="font-mono text-[11px] text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 rounded px-2.5 py-1.5 break-all">
                {this.state.errorMessage}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={this.handleRecover}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Retry Module</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
