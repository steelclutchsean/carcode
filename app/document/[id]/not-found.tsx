import Link from 'next/link';
import { FileQuestion, ArrowLeft } from 'lucide-react';

export default function DocumentNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center space-y-8 max-w-lg">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center mx-auto">
          <FileQuestion className="w-12 h-12 text-primary" />
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl font-bold">Document Not Found</h1>
          <p className="text-foreground/60 text-lg">
            This document doesn't exist or you don't have permission to view it.
          </p>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 glass-button bg-gradient-to-r from-primary to-glass-400 text-white font-semibold"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
