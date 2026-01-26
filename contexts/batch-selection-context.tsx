'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface BatchSelectionContextType {
  selectedDocuments: Set<string>;
  toggleDocument: (id: string) => void;
  selectAll: (ids: string[]) => void;
  clearSelection: () => void;
  isSelected: (id: string) => boolean;
  hasSelection: boolean;
  selectionCount: number;
}

const BatchSelectionContext = createContext<BatchSelectionContextType | undefined>(
  undefined
);

export function BatchSelectionProvider({ children }: { children: ReactNode }) {
  const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(
    new Set()
  );

  const toggleDocument = (id: string) => {
    setSelectedDocuments((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectAll = (ids: string[]) => {
    setSelectedDocuments(new Set(ids));
  };

  const clearSelection = () => {
    setSelectedDocuments(new Set());
  };

  const isSelected = (id: string) => {
    return selectedDocuments.has(id);
  };

  const hasSelection = selectedDocuments.size > 0;
  const selectionCount = selectedDocuments.size;

  return (
    <BatchSelectionContext.Provider
      value={{
        selectedDocuments,
        toggleDocument,
        selectAll,
        clearSelection,
        isSelected,
        hasSelection,
        selectionCount,
      }}
    >
      {children}
    </BatchSelectionContext.Provider>
  );
}

export function useBatchSelection() {
  const context = useContext(BatchSelectionContext);
  if (!context) {
    throw new Error('useBatchSelection must be used within BatchSelectionProvider');
  }
  return context;
}
