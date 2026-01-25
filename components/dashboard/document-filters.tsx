'use client';

import { Search, Filter, X, Star, Tag } from 'lucide-react';
import { useState, useEffect } from 'react';

export type SortOption = 'date-desc' | 'date-asc' | 'title-asc' | 'title-desc';
export type FileTypeFilter = 'all' | 'pdf' | 'epub' | 'docx' | 'txt';

interface TagData {
  id: string;
  name: string;
  color: string;
}

interface DocumentFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  fileTypeFilter: FileTypeFilter;
  onFileTypeChange: (type: FileTypeFilter) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  showFavoritesOnly?: boolean;
  onShowFavoritesOnlyChange?: (show: boolean) => void;
  selectedTagIds?: string[];
  onSelectedTagIdsChange?: (tagIds: string[]) => void;
  totalCount: number;
  filteredCount: number;
}

export function DocumentFilters({
  searchQuery,
  onSearchChange,
  fileTypeFilter,
  onFileTypeChange,
  sortBy,
  onSortChange,
  showFavoritesOnly = false,
  onShowFavoritesOnlyChange,
  selectedTagIds = [],
  onSelectedTagIdsChange,
  totalCount,
  filteredCount,
}: DocumentFiltersProps) {
  const [showFilters, setShowFilters] = useState(false);
  const [availableTags, setAvailableTags] = useState<TagData[]>([]);

  useEffect(() => {
    if (onSelectedTagIdsChange) {
      fetchTags();
    }
  }, []);

  const fetchTags = async () => {
    try {
      const response = await fetch('/api/tags');
      if (!response.ok) throw new Error('Failed to fetch tags');

      const data = await response.json();
      setAvailableTags(data.tags);
    } catch (error) {
      console.error('Fetch tags error:', error);
    }
  };

  const toggleTag = (tagId: string) => {
    if (!onSelectedTagIdsChange) return;

    if (selectedTagIds.includes(tagId)) {
      onSelectedTagIdsChange(selectedTagIds.filter((id) => id !== tagId));
    } else {
      onSelectedTagIdsChange([...selectedTagIds, tagId]);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-12 pr-12 py-3 glass-card border-0 focus:ring-2 focus:ring-primary/50 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {onShowFavoritesOnlyChange && (
          <button
            onClick={() => onShowFavoritesOnlyChange(!showFavoritesOnly)}
            className={`glass-button px-4 py-3 flex items-center gap-2 ${
              showFavoritesOnly ? 'bg-yellow-500/20 text-yellow-600' : ''
            }`}
            title={showFavoritesOnly ? 'Show all documents' : 'Show favorites only'}
          >
            <Star className={`w-5 h-5 ${showFavoritesOnly ? 'fill-current' : ''}`} />
            Favorites
          </button>
        )}

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`glass-button px-4 py-3 flex items-center gap-2 ${
            showFilters ? 'bg-primary/10 text-primary' : ''
          }`}
        >
          <Filter className="w-5 h-5" />
          Filters
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="glass-card p-6 space-y-6 animate-fade-in">
          <div className="grid md:grid-cols-2 gap-6">
            {/* File Type Filter */}
            <div>
              <label className="block text-sm font-semibold mb-3">File Type</label>
              <div className="flex flex-wrap gap-2">
                {(['all', 'pdf', 'epub', 'docx', 'txt'] as FileTypeFilter[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => onFileTypeChange(type)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      fileTypeFilter === type
                        ? 'bg-gradient-to-r from-primary to-glass-400 text-white'
                        : 'glass-button text-foreground/70 hover:text-foreground'
                    }`}
                  >
                    {type === 'all' ? 'All Files' : type.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort Options */}
            <div>
              <label className="block text-sm font-semibold mb-3">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="w-full px-4 py-2 glass-card border-0 focus:ring-2 focus:ring-primary/50 transition-all"
              >
                <option value="date-desc">Newest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="title-asc">Title (A-Z)</option>
                <option value="title-desc">Title (Z-A)</option>
              </select>
            </div>
          </div>

          {/* Tags Filter */}
          {onSelectedTagIdsChange && availableTags.length > 0 && (
            <div>
              <label className="block text-sm font-semibold mb-3">Filter by Tags</label>
              <div className="flex flex-wrap gap-2">
                {availableTags.map((tag) => (
                  <button
                    key={tag.id}
                    onClick={() => toggleTag(tag.id)}
                    className={`px-3 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                      selectedTagIds.includes(tag.id)
                        ? 'bg-primary/20 text-primary border-2'
                        : 'glass-button text-foreground/70 hover:text-foreground'
                    }`}
                    style={{
                      borderColor: selectedTagIds.includes(tag.id) ? tag.color : undefined,
                    }}
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: tag.color }}
                    />
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Results Count */}
          <div className="pt-4 border-t border-white/10">
            <p className="text-sm text-foreground/60">
              Showing {filteredCount} of {totalCount} document{totalCount !== 1 ? 's' : ''}
              {(searchQuery || fileTypeFilter !== 'all' || showFavoritesOnly || selectedTagIds.length > 0) && (
                <button
                  onClick={() => {
                    onSearchChange('');
                    onFileTypeChange('all');
                    onShowFavoritesOnlyChange?.(false);
                    onSelectedTagIdsChange?.([]);
                  }}
                  className="ml-2 text-primary hover:underline"
                >
                  Clear filters
                </button>
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
