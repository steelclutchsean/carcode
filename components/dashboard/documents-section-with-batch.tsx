'use client';

import { DocumentsSection } from './documents-section';
import { BatchSelectionProvider } from '@/contexts/batch-selection-context';
import { BatchOperationsToolbar } from '@/components/batch/batch-operations-toolbar';
import type { Document } from '@/lib/db/schema';

interface DocumentsSectionWithBatchProps {
  documents: Document[];
  favoriteDocumentIds: Set<string>;
  documentTagsMap: Map<string, string[]>;
}

export function DocumentsSectionWithBatch({
  documents,
  favoriteDocumentIds,
  documentTagsMap,
}: DocumentsSectionWithBatchProps) {
  return (
    <BatchSelectionProvider>
      <DocumentsSection
        documents={documents}
        favoriteDocumentIds={favoriteDocumentIds}
        documentTagsMap={documentTagsMap}
      />
      <BatchOperationsToolbar />
    </BatchSelectionProvider>
  );
}
