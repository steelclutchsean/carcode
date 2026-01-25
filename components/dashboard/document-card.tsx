'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileText, Calendar, FileType, Trash2, MoreVertical, Edit } from 'lucide-react';
import { formatDate, formatFileSize } from '@/lib/utils';
import type { Document } from '@/lib/db/schema';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

interface DocumentCardProps {
  document: Document;
}

export function DocumentCard({ document: doc }: DocumentCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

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

  return (
    <div className="glass-card p-6 hover:shadow-2xl transition-all group relative">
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
          </div>
        </div>
      </Link>
    </div>
  );
}
