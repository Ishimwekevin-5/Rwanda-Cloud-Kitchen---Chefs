import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
  isPermissionError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
    isPermissionError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    let message = 'Something went wrong while syncing your data.';
    let isPermissionError = false;

    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed && parsed.error) {
        isPermissionError =
          parsed.error.toLowerCase().includes('permission') ||
          parsed.error.toLowerCase().includes('insufficient');
        message = isPermissionError
          ? 'Your account does not have permission to perform that action. Please sign in with a verified Google account and try again.'
          : parsed.error;
      }
    } catch {
      if (error.message) {
        message = error.message;
      }
    }

    return { hasError: true, message, isPermissionError };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, message: '', isPermissionError: false });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white text-revolut-dark flex items-center justify-center px-8">
          <div className="max-w-lg w-full bg-surface-light rounded-[24px] border border-rui-grey-20 p-10 text-center">
            <div className="w-14 h-14 rounded-full bg-white border border-rui-grey-20 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="text-[#e23b4a]" size={26} />
            </div>
            <h1 className="text-3xl font-medium tracking-tight mb-4">
              {this.state.isPermissionError ? 'Access restricted' : 'Something went wrong'}
            </h1>
            <p className="text-base text-[#505a63] leading-relaxed tracking-[0.24px] mb-8">
              {this.state.message}
            </p>
            <button onClick={this.handleReload} className="btn-pill-dark gap-2">
              <RefreshCw size={16} />
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
