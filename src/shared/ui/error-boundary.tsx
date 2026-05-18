import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from './button';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (props: { error: Error; reset: () => void }) => ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught:', error, errorInfo);
    }
  }

  reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    if (this.props.fallback) {
      return this.props.fallback({ error, reset: this.reset });
    }

    return (
      <div
        role="alert"
        className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 px-6 text-center"
      >
        <AlertTriangle className="size-12 text-destructive" />
        <div>
          <h2 className="text-xl font-semibold">Algo deu errado</h2>
          <p className="mt-1 text-sm text-muted-foreground">{error.message}</p>
        </div>
        <Button variant="outline" onClick={this.reset}>
          Tentar novamente
        </Button>
      </div>
    );
  }
}
