import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && parsed.error) {
          friendly = `Database access error (${parsed.operationType}): ${parsed.error}`;
        }
      } catch {
        // Use raw message
      }

      return (
        <div className="min-h-screen bg-campus-radial text-dark-on-background flex items-center justify-center p-gutter-lg">
          <div className="max-w-md w-full bg-dark-surface border border-dark-outline-variant rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm text-dark-error">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">error</span>
              <h1 className="font-headline text-headline-sm text-dark-on-surface">Something went wrong</h1>
            </div>
            <p className="font-body text-body-md text-dark-on-surface-variant break-words">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="self-start inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded bg-dark-primary text-dark-on-primary font-body text-label-lg hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors duration-state-change"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
