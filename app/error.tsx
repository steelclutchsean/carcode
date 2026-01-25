'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, Home, RotateCcw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center space-y-8 max-w-lg">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500/20 to-red-400/20 flex items-center justify-center mx-auto">
          <AlertCircle className="w-12 h-12 text-red-500" />
        </div>

        <div className="space-y-4">
          <h1 className="text-6xl font-bold text-red-500">Error</h1>
          <h2 className="text-3xl font-bold">Something went wrong!</h2>
          <p className="text-foreground/60 text-lg">
            We encountered an unexpected error. Please try again or contact support if the problem persists.
          </p>
          {process.env.NODE_ENV === 'development' && error.message && (
            <div className="glass-card p-4 text-left">
              <p className="text-sm font-mono text-red-600 break-words">{error.message}</p>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={reset}
            className="glass-button bg-gradient-to-r from-primary to-glass-400 text-white font-semibold flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            Try Again
          </button>
          <Link
            href="/"
            className="glass-button flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5" />
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
