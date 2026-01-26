'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileText, Calendar, FileType, Trash2, MoreVertical, Edit, Star } from 'lucide-react';
import { formatDate, formatFileSize } from '@/lib/utils';
import type { Document } from '@/lib/db/schema';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { DocumentTags } from '@/components/tags/document-tags';
import { useBatchSelection } from '@/contexts/batch-selection-context';

interface DocumentCardProps {
  document: Document;
  isFavorited?: boolean;
}

export function DocumentCard({ document: doc, isFavorited: initialIsFavorited = false }: DocumentCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [isFavorited, setIsFavorited] = useState(initialIsFavorited);
  const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);
  const [newTitle, setNewTitle] = useState(doc.title);
  const router = useRouter();
  const { toggleDocument, isSelected } = useBatchSelection();
  const selected = isSelected(doc.id);

  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleDocument(doc.id);
  };

  const handleRename = async () => {
    if (!newTitle.trim()) {
      toast({
        variant: 'error',
        title: 'Invalid title',
        description: 'Document title cannot be empty.',
      });
      return;
    }

    setIsRenaming(true);
    try {
      const response = await fetch(`/api/documents/${doc.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle.trim() }),
      });

      if (!response.ok) {
        throw new Error('Failed to rename');
      }

      toast({
        variant: 'success',
        title: 'Document renamed',
        description: 'Your document has been successfully renamed.',
      });

      router.refresh();
    } catch (error) {
      console.error('Rename error:', error);
      toast({
        variant: 'error',
        title: 'Rename failed',
        description: 'Could not rename the document. Please try again.',
      });
    } finally {
      setIsRenaming(false);
      setShowRenameModal(false);
      setShowMenu(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/documents/${doc.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete');
      }

      toast({
        variant: 'success',
        title: 'Document deleted',
        description: 'Your document has been successfully deleted.',
      });

      router.refresh();
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        variant: 'error',
        title: 'Delete failed',
        description: 'Could not delete the document. Please try again.',
      });
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
      setShowMenu(false);
    }
  };

  const handleFavoriteToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setIsFavoriteLoading(true);
    try {
      const method = isFavorited ? 'DELETE' : 'POST';
      const response = await fetch(`/api/favorites/${doc.id}`, {
        method,
      });

      if (!response.ok) {
        throw new Error('Failed to update favorite');
      }

      setIsFavorited(!isFavorited);

      toast({
        variant: 'success',
        title: isFavorited ? 'Removed from favorites' : 'Added to favorites!',
        description: isFavorited
          ? 'Document removed from your favorites'
          : 'Document saved to your favorites',
      });

      router.refresh();
    } catch (error) {
      console.error('Favorite error:', error);
      toast({
        variant: 'error',
        title: 'Action failed',
        description: 'Could not update favorites. Please try again.',
      });
    } finally {
      setIsFavoriteLoading(false);
    }
  };

  return (
    <div className={`glass-card p-6 hover:shadow-2xl transition-all group relative ${
      selected ? 'ring-2 ring-primary' : ''
    }`}>
      {/* Batch Selection Checkbox */}
      <div
        onClick={handleCheckboxClick}
        className={`absolute top-4 left-4 w-6 h-6 rounded border-2 cursor-pointer transition-all flex items-center justify-center ${
          selected
            ? 'bg-primary border-primary opacity-100'
            : 'border-white/30 opacity-0 group-hover:opacity-100 hover:border-primary'
        }`}
      >
        {selected && (
          <svg
            className="w-4 h-4 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}
      </div>

      {/* Favorite Button */}
      <button
        onClick={handleFavoriteToggle}
        disabled={isFavoriteLoading}
        className={`absolute top-4 right-14 w-8 h-8 rounded-lg glass-button transition-all flex items-center justify-center ${
          isFavorited
            ? 'opacity-100 text-yellow-600'
            : 'opacity-0 group-hover:opacity-100'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
        title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
      >
        <Star className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
      </button>

      {/* Menu Button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          setShowMenu(!showMenu);
        }}
        className="absolute top-4 right-4 w-8 h-8 rounded-lg glass-button opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {/* Dropdown Menu */}
      {showMenu && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowMenu(false)}
          />
          <div className="absolute top-12 right-4 z-50 glass-card p-2 min-w-[150px] shadow-xl">
            <button
              onClick={() => {
                setShowRenameModal(true);
                setShowMenu(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-primary/10 text-foreground transition-colors text-sm"
            >
              <Edit className="w-4 h-4" />
              Rename
            </button>
            <button
              onClick={() => {
                setShowDeleteConfirm(true);
                setShowMenu(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-500/10 text-red-600 transition-colors text-sm"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </>
      )}

      {/* Rename Modal */}
      {showRenameModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card p-6 max-w-md w-full space-y-4 animate-fade-in">
            <h3 className="text-xl font-bold">Rename Document</h3>
            <div>
              <label className="block text-sm font-semibold mb-2">New Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRename();
                  if (e.key === 'Escape') setShowRenameModal(false);
                }}
                className="w-full px-4 py-3 glass-card border-0 focus:ring-2 focus:ring-primary/50 transition-all"
                placeholder="Enter document title"
                autoFocus
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRenameModal(false);
                  setNewTitle(doc.title);
                }}
                disabled={isRenaming}
                className="flex-1 glass-button text-foreground/70 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRename}
                disabled={isRenaming || !newTitle.trim()}
                className="flex-1 glass-button bg-gradient-to-r from-primary to-glass-400 text-white disabled:opacity-50"
              >
                {isRenaming ? 'Renaming...' : 'Rename'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card p-6 max-w-md w-full space-y-4 animate-fade-in">
            <h3 className="text-xl font-bold">Delete Document?</h3>
            <p className="text-foreground/70">
              Are you sure you want to delete <span className="font-semibold">{doc.title}</span>?
              This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="flex-1 glass-button text-foreground/70 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 glass-button bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Card Content */}
      <Link href={`/document/${doc.id}`} className="block">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
            <FileText className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0 pr-8">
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

            {/* Tags */}
            <div className="mt-3">
              <DocumentTags documentId={doc.id} />
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
