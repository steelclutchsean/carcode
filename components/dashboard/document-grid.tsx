import Link from 'next/link';
import { FileText, Calendar, FileType } from 'lucide-react';
import { formatDate, formatFileSize } from '@/lib/utils';
import type { Document } from '@/lib/db/schema';

interface DocumentGridProps {
  documents: Document[];
}

export function DocumentGrid({ documents }: DocumentGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {documents.map((doc) => (
        <Link
          key={doc.id}
          href={`/document/${doc.id}`}
          className="glass-card p-6 hover:shadow-2xl transition-all hover:-translate-y-1 group"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg mb-2 truncate group-hover:text-primary transition-colors">
                {doc.title}
              </h3>
              <div className="space-y-1 text-sm text-foreground/60">
                <div className="flex items-center gap-2">
                  <FileType className="w-4 h-4" />
                  <span className="uppercase">{doc.fileType}</span>
                  <span>•</span>
                  <span>{formatFileSize(doc.fileSize)}</span>
                </div>
                {doc.pageCount && (
                  <div className="flex items-center gap-2">
                    <span>{doc.pageCount} pages</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(doc.uploadedAt)}</span>
                </div>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
