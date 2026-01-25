'use client';

import { useState, useEffect } from 'react';
import { Tag, Plus, Edit2, Trash2, X, Check } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface TagData {
  id: string;
  name: string;
  color: string;
  userId: string;
  createdAt: Date;
}

const TAG_COLORS = [
  '#3B82F6', // blue
  '#EF4444', // red
  '#10B981', // green
  '#F59E0B', // amber
  '#8B5CF6', // purple
  '#EC4899', // pink
  '#14B8A6', // teal
  '#F97316', // orange
];

export function TagManager() {
  const [tags, setTags] = useState<TagData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [editingTagId, setEditingTagId] = useState<string | null>(null);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(TAG_COLORS[0]);
  const [editTagName, setEditTagName] = useState('');
  const [editTagColor, setEditTagColor] = useState('');

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/tags');
      if (!response.ok) throw new Error('Failed to fetch tags');

      const data = await response.json();
      setTags(data.tags);
    } catch (error) {
      console.error('Fetch error:', error);
      toast({
        variant: 'error',
        title: 'Error',
        description: 'Failed to load tags',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createTag = async () => {
    if (!newTagName.trim()) {
      toast({
        variant: 'error',
        title: 'Invalid name',
        description: 'Tag name cannot be empty',
      });
      return;
    }

    try {
      const response = await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newTagName.trim(), color: newTagColor }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create tag');
      }

      const data = await response.json();
      setTags([data.tag, ...tags]);
      setNewTagName('');
      setNewTagColor(TAG_COLORS[0]);
      setIsCreating(false);

      toast({
        variant: 'success',
        title: 'Tag created',
        description: 'Tag has been created successfully',
      });
    } catch (error: any) {
      console.error('Create error:', error);
      toast({
        variant: 'error',
        title: 'Failed to create tag',
        description: error.message,
      });
    }
  };

  const updateTag = async (tagId: string) => {
    if (!editTagName.trim()) {
      toast({
        variant: 'error',
        title: 'Invalid name',
        description: 'Tag name cannot be empty',
      });
      return;
    }

    try {
      const response = await fetch(`/api/tags/${tagId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editTagName.trim(), color: editTagColor }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update tag');
      }

      const data = await response.json();
      setTags(tags.map((t) => (t.id === tagId ? data.tag : t)));
      setEditingTagId(null);

      toast({
        variant: 'success',
        title: 'Tag updated',
        description: 'Tag has been updated successfully',
      });
    } catch (error: any) {
      console.error('Update error:', error);
      toast({
        variant: 'error',
        title: 'Failed to update tag',
        description: error.message,
      });
    }
  };

  const deleteTag = async (tagId: string) => {
    if (!confirm('Are you sure you want to delete this tag? It will be removed from all documents.')) {
      return;
    }

    try {
      const response = await fetch(`/api/tags/${tagId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete tag');

      setTags(tags.filter((t) => t.id !== tagId));

      toast({
        variant: 'success',
        title: 'Tag deleted',
        description: 'Tag has been deleted successfully',
      });
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        variant: 'error',
        title: 'Failed to delete tag',
        description: 'Could not delete tag. Please try again.',
      });
    }
  };

  const startEditing = (tag: TagData) => {
    setEditingTagId(tag.id);
    setEditTagName(tag.name);
    setEditTagColor(tag.color);
  };

  if (isLoading) {
    return (
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <Tag className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-bold">Manage Tags</h3>
        </div>
        <p className="text-foreground/60">Loading tags...</p>
      </div>
    );
  }

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Tag className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-bold">Manage Tags</h3>
        </div>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="glass-button px-4 py-2 flex items-center gap-2 text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          New Tag
        </button>
      </div>

      {/* Create New Tag Form */}
      {isCreating && (
        <div className="glass-card p-4 mb-4 space-y-3">
          <input
            type="text"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') createTag();
              if (e.key === 'Escape') setIsCreating(false);
            }}
            placeholder="Tag name..."
            className="w-full px-4 py-2 glass-card border-0 focus:ring-2 focus:ring-primary/50 transition-all"
            autoFocus
          />
          <div className="flex items-center gap-2">
            <span className="text-sm text-foreground/60">Color:</span>
            <div className="flex gap-2">
              {TAG_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setNewTagColor(color)}
                  className={`w-6 h-6 rounded-full transition-all ${
                    newTagColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-background' : ''
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={createTag}
              className="flex-1 glass-button bg-primary text-white py-2 flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              Create
            </button>
            <button
              onClick={() => {
                setIsCreating(false);
                setNewTagName('');
                setNewTagColor(TAG_COLORS[0]);
              }}
              className="flex-1 glass-button py-2"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Tags List */}
      {tags.length === 0 ? (
        <p className="text-center py-8 text-foreground/60">
          No tags yet. Create your first tag to organize documents.
        </p>
      ) : (
        <div className="space-y-2">
          {tags.map((tag) => (
            <div key={tag.id} className="glass-card p-3">
              {editingTagId === tag.id ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editTagName}
                    onChange={(e) => setEditTagName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') updateTag(tag.id);
                      if (e.key === 'Escape') setEditingTagId(null);
                    }}
                    className="w-full px-3 py-2 glass-card border-0 focus:ring-2 focus:ring-primary/50 transition-all"
                    autoFocus
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-foreground/60">Color:</span>
                    <div className="flex gap-2">
                      {TAG_COLORS.map((color) => (
                        <button
                          key={color}
                          onClick={() => setEditTagColor(color)}
                          className={`w-6 h-6 rounded-full transition-all ${
                            editTagColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-background' : ''
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateTag(tag.id)}
                      className="flex-1 glass-button bg-primary text-white py-2 flex items-center justify-center gap-2"
                    >
                      <Check className="w-4 h-4" />
                      Save
                    </button>
                    <button
                      onClick={() => setEditingTagId(null)}
                      className="flex-1 glass-button py-2"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: tag.color }}
                    />
                    <span className="font-medium">{tag.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startEditing(tag)}
                      className="glass-button p-2 hover:bg-primary/10 hover:text-primary transition-colors"
                      title="Edit tag"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteTag(tag.id)}
                      className="glass-button p-2 hover:bg-red-500/10 hover:text-red-600 transition-colors"
                      title="Delete tag"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
