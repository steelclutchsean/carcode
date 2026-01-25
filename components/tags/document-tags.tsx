'use client';

import { useState, useEffect } from 'react';
import { Tag, Plus, X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface TagData {
  id: string;
  name: string;
  color: string;
  userId: string;
  createdAt: Date;
}

interface DocumentTagsProps {
  documentId: string;
}

export function DocumentTags({ documentId }: DocumentTagsProps) {
  const [documentTags, setDocumentTags] = useState<TagData[]>([]);
  const [allTags, setAllTags] = useState<TagData[]>([]);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDocumentTags();
    fetchAllTags();
  }, [documentId]);

  const fetchDocumentTags = async () => {
    try {
      const response = await fetch(`/api/documents/${documentId}/tags`);
      if (!response.ok) throw new Error('Failed to fetch tags');

      const data = await response.json();
      setDocumentTags(data.tags);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAllTags = async () => {
    try {
      const response = await fetch('/api/tags');
      if (!response.ok) throw new Error('Failed to fetch tags');

      const data = await response.json();
      setAllTags(data.tags);
    } catch (error) {
      console.error('Fetch error:', error);
    }
  };

  const addTag = async (tagId: string) => {
    try {
      const response = await fetch(`/api/documents/${documentId}/tags`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tagId }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to add tag');
      }

      const data = await response.json();
      setDocumentTags([...documentTags, data.tag]);
      setShowAddMenu(false);

      toast({
        variant: 'success',
        title: 'Tag added',
        description: 'Tag has been added to document',
      });
    } catch (error: any) {
      console.error('Add tag error:', error);
      toast({
        variant: 'error',
        title: 'Failed to add tag',
        description: error.message,
      });
    }
  };

  const removeTag = async (tagId: string) => {
    try {
      const response = await fetch(
        `/api/documents/${documentId}/tags?tagId=${tagId}`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) throw new Error('Failed to remove tag');

      setDocumentTags(documentTags.filter((t) => t.id !== tagId));

      toast({
        variant: 'success',
        title: 'Tag removed',
        description: 'Tag has been removed from document',
      });
    } catch (error) {
      console.error('Remove tag error:', error);
      toast({
        variant: 'error',
        title: 'Failed to remove tag',
        description: 'Could not remove tag. Please try again.',
      });
    }
  };

  const availableTags = allTags.filter(
    (tag) => !documentTags.find((dt) => dt.id === tag.id)
  );

  if (isLoading) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 flex-wrap" onClick={(e) => e.preventDefault()}>
      {/* Display Tags */}
      {documentTags.map((tag) => (
        <div
          key={tag.id}
          className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium glass-card group/tag"
          style={{ borderColor: tag.color, borderWidth: '1px' }}
        >
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: tag.color }}
          />
          <span>{tag.name}</span>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              removeTag(tag.id);
            }}
            className="opacity-0 group-hover/tag:opacity-100 hover:text-red-600 transition-all"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}

      {/* Add Tag Button */}
      <div className="relative">
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setShowAddMenu(!showAddMenu);
          }}
          className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium glass-button hover:bg-primary/10 hover:text-primary transition-colors"
        >
          <Plus className="w-3 h-3" />
          <span>Tag</span>
        </button>

        {/* Add Tag Menu */}
        {showAddMenu && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowAddMenu(false);
              }}
            />
            <div className="absolute top-8 left-0 z-50 glass-card p-2 min-w-[200px] max-h-[200px] overflow-y-auto shadow-xl">
              {availableTags.length === 0 ? (
                <p className="text-xs text-foreground/60 p-2">
                  No tags available. Create tags in settings.
                </p>
              ) : (
                availableTags.map((tag) => (
                  <button
                    key={tag.id}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      addTag(tag.id);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-primary/10 text-foreground transition-colors text-sm"
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: tag.color }}
                    />
                    <span>{tag.name}</span>
                  </button>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
