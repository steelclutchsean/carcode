'use client';

import { useState } from 'react';
import { Trash2, Tag, Download, X } from 'lucide-react';
import { useBatchSelection } from '@/contexts/batch-selection-context';
import { useRouter } from 'next/navigation';

interface BatchOperationsToolbarProps {
  onOperationComplete?: () => void;
}

export function BatchOperationsToolbar({
  onOperationComplete,
}: BatchOperationsToolbarProps) {
  const {
    selectedDocuments,
    clearSelection,
    hasSelection,
    selectionCount,
  } = useBatchSelection();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleBatchDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectionCount} document(s)?`)) {
      return;
    }

    try {
      setLoading(true);
      const deletePromises = Array.from(selectedDocuments).map((id) =>
        fetch(`/api/documents/${id}`, { method: 'DELETE' })
      );

      await Promise.all(deletePromises);
      clearSelection();
      onOperationComplete?.();
      router.refresh();
    } catch (error) {
      console.error('Batch delete error:', error);
      alert('Failed to delete some documents');
    } finally {
      setLoading(false);
    }
  };

  const handleBatchExport = async () => {
    try {
      setLoading(true);
      // Export all selected documents as a ZIP file
      const exportPromises = Array.from(selectedDocuments).map(async (id) => {
        const response = await fetch(`/api/documents/${id}`);
        const data = await response.json();
        return data.document;
      });

      const documents = await Promise.all(exportPromises);

      // Create a simple text export (in a real app, you'd create a ZIP)
      const exportContent = documents
        .map(
          (doc) =>
            `=== ${doc.title} ===\n${doc.author ? `by ${doc.author}\n` : ''}\n${doc.textContent}\n\n`
        )
        .join('\n---\n\n');

      const blob = new Blob([exportContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `batch-export-${new Date().toISOString().split('T')[0]}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Batch export error:', error);
      alert('Failed to export documents');
    } finally {
      setLoading(false);
    }
  };

  if (!hasSelection) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 animate-fade-in">
      <div className="glass-card px-6 py-4 border border-primary/30 shadow-2xl">
        <div className="flex items-center gap-6">
          {/* Selection Count */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-sm font-bold text-primary">
                {selectionCount}
              </span>
            </div>
            <span className="text-sm font-medium">
              {selectionCount} selected
            </span>
          </div>

          {/* Divider */}
          <div className="w-px h-6 bg-white/10" />

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleBatchExport}
              disabled={loading}
              className="glass-button px-4 py-2 flex items-center gap-2 text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Export selected"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button
              onClick={handleBatchDelete}
              disabled={loading}
              className="glass-button px-4 py-2 flex items-center gap-2 text-sm font-medium hover:bg-red-500/10 hover:text-red-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Delete selected"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">Delete</span>
            </button>
          </div>

          {/* Divider */}
          <div className="w-px h-6 bg-white/10" />

          {/* Clear Selection */}
          <button
            onClick={clearSelection}
            className="glass-button p-2 hover:bg-white/5 transition-colors"
            title="Clear selection"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
