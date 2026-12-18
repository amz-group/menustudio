import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected error occurred.' };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F6F1E9] p-6 text-[#24160F]">
          <div className="w-full max-w-md rounded-2xl border border-[#E6DCCD] bg-[#FCF9F4] p-7 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FBF1DE] text-[#9C6B16]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-semibold">هەڵەیەک ڕوویدا / Something went wrong</h2>
            <p className="mt-2 text-sm text-[#6C5A4C] break-words">{this.state.message.slice(0, 220)}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-brass mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium"
            >
              <RotateCcw className="h-4 w-4" />
              نوێکردنەوەی پەڕە
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
