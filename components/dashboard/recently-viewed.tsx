'use client';

import { useState, useEffect } from 'react';
import { Clock, FileText, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import type { Document } from '@/lib/db/schema';

interface RecentDocument extends Document {
  viewedAt: Date;
}

export function RecentlyViewed() {
  const [documents, setDocuments] = useState<RecentDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRecentlyViewed();
  }, []);

  const fetchRecentlyViewed = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/recently-viewed?limit=5');
      if (!response.ok) throw new Error('Failed to fetch');

      const data = await response.json();
      setDocuments(data.documents);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <Clock className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-bold">Recently Viewed</h3>
        </div>
        <div className="text-center py-8">
          <Loader2 className="w-6 h-6 mx-auto text-primary animate-spin" />
        </div>
      </div>
    );
  }

  if (documents.length === 0) {
    return null; // Don't show section if no recent views
  }

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-3 mb-4">
        <Clock className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-bold">Recently Viewed</h3>
      </div>

      <div className="space-y-2">
        {documents.map((doc) => (
          <Link
            key={doc.id}
            href={`/document/${doc.id}`}
            className="block px-4 py-3 glass-card hover:shadow-lg transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <FileText className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold truncate group-hover:text-primary transition-colors">
                  {doc.title}
                </h4>
                <div className="flex items-center gap-2 text-xs text-foreground/60">
                  <Clock className="w-3 h-3" />
                  <span>{formatDate(new Date(doc.viewedAt))}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
