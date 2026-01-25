import type { Document } from '@/lib/db/schema';
import { DocumentCard } from './document-card';

interface DocumentGridProps {
  documents: Document[];
  favoriteDocumentIds?: Set<string>;
}

export function DocumentGrid({ documents, favoriteDocumentIds = new Set() }: DocumentGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {documents.map((doc) => (
        <DocumentCard
          key={doc.id}
          document={doc}
          isFavorited={favoriteDocumentIds.has(doc.id)}
        />
      ))}
    </div>
  );
}
