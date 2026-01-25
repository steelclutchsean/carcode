'use client';

import { useState, useMemo } from 'react';
import type { Document } from '@/lib/db/schema';
import { DocumentGrid } from './document-grid';
import { DocumentFilters, type SortOption, type FileTypeFilter } from './document-filters';
import { FileQuestion } from 'lucide-react';

interface DocumentsSectionProps {
  documents: Document[];
  favoriteDocumentIds?: Set<string>;
}

export function DocumentsSection({ documents, favoriteDocumentIds = new Set() }: DocumentsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [fileTypeFilter, setFileTypeFilter] = useState<FileTypeFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Filter and sort documents
  const filteredDocuments = useMemo(() => {
    let filtered = [...documents];

    // Favorites filter
    if (showFavoritesOnly) {
      filtered = filtered.filter((doc) => favoriteDocumentIds.has(doc.id));
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((doc) =>
        doc.title.toLowerCase().includes(query)
      );
    }

    // File type filter
    if (fileTypeFilter !== 'all') {
      filtered = filtered.filter((doc) => doc.fileType === fileTypeFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
        case 'date-asc':
          return new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime();
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

    return filtered;
  }, [documents, searchQuery, fileTypeFilter, sortBy, showFavoritesOnly, favoriteDocumentIds]);

  return (
    <div className="space-y-6">
      <DocumentFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        fileTypeFilter={fileTypeFilter}
        onFileTypeChange={setFileTypeFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
        showFavoritesOnly={showFavoritesOnly}
        onShowFavoritesOnlyChange={setShowFavoritesOnly}
        totalCount={documents.length}
        filteredCount={filteredDocuments.length}
      />

      {filteredDocuments.length === 0 ? (
        <div className="text-center py-16 glass-card">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center mx-auto mb-4">
            <FileQuestion className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No documents found</h3>
          <p className="text-foreground/60">
            {searchQuery || fileTypeFilter !== 'all' || showFavoritesOnly
              ? 'Try adjusting your search or filters'
              : 'No documents match your criteria'}
          </p>
        </div>
      ) : (
        <DocumentGrid documents={filteredDocuments} favoriteDocumentIds={favoriteDocumentIds} />
      )}
    </div>
  );
}
