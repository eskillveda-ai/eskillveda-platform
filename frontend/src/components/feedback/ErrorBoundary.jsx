import React from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import { Button } from '../ui/Button';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
    console.error('[eSkillVeda ErrorBoundary]', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return typeof this.props.fallback === 'function'
          ? this.props.fallback({ error: this.state.error, resetErrorBoundary: this.handleReset })
          : this.props.fallback;
      }

      return (
        <div
          role="alert"
          aria-live="assertive"
          className="min-h-[380px] w-full flex items-center justify-center p-6 sm:p-10 my-4"
        >
          <div className="max-w-md w-full p-6 sm:p-8 rounded-2xl bg-bg-card border border-border-subtle shadow-lg text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center">
              <AlertTriangle size={28} />
            </div>

            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
                Something went wrong
              </h2>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                An unexpected error interrupted this view. Our engineering team has been notified.
              </p>
            </div>

            {import.meta.env.DEV && this.state.error && (
              <details className="text-left bg-bg-surface p-3 rounded-lg border border-border-subtle text-xs text-rose-400 overflow-x-auto">
                <summary className="cursor-pointer font-mono font-medium text-text-muted hover:text-text-primary">
                  Error Details (Dev Mode)
                </summary>
                <pre className="mt-2 font-mono whitespace-pre-wrap text-[11px] leading-tight">
                  {this.state.error.toString()}
                  {'\n'}
                  {this.state.error.stack}
                </pre>
              </details>
            )}

            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={this.handleReset}
              >
                <RotateCcw size={15} className="mr-1.5" />
                Try Again
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => { window.location.href = '/'; }}
              >
                <Home size={15} className="mr-1.5" />
                Return Home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
