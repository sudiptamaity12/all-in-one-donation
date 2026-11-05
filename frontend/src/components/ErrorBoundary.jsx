import React, { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an unhandled runtime error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-(--background) px-4">
          <div className="glass p-8 md:p-12 rounded-3xl border border-red-200/50 max-w-lg w-full text-center space-y-6 shadow-xl animate-scale-up">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
              <AlertTriangle size={36} />
            </div>
            
            <div className="space-y-2">
              <h1 className="text-2xl font-black text-(--text)">Something went wrong</h1>
              <p className="text-sm text-(--text-muted) leading-relaxed">
                An unexpected error occurred in the application. We apologize for the inconvenience.
              </p>
            </div>

            {import.meta.env.DEV && this.state.error && (
              <pre className="text-left bg-slate-100 dark:bg-slate-800 p-4 rounded-xl text-xs overflow-auto max-h-40 border border-(--border) text-(--text)">
                {this.state.error.toString()}
              </pre>
            )}

            <button 
              onClick={this.handleReset}
              className="btn btn-primary w-full py-3 flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all"
            >
              <RefreshCw size={18} /> Return to Homepage
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
