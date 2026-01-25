'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, TrendingUp, Clock, BookOpen, User, ThumbsUp, Star } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';

interface ContentResult {
  id: string;
  title: string;
  bookTitle?: string;
  author?: string;
  uploadedAt: Date;
  user: {
    id: string;
    name: string;
    username: string;
    image: string;
    points: number;
  };
  generatedContent: Array<{
    id: string;
    contentType: string;
    upvotes: number;
    downvotes: number;
    score: number;
  }>;
}

export function DiscoverContent() {
  const [searchQuery, setSearchQuery] = useState('');
  const [contentType, setContentType] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [results, setResults] = useState<ContentResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    fetchContent();
  }, [searchQuery, contentType, sortBy]);

  const fetchContent = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('q', searchQuery);
      if (contentType) params.append('type', contentType);
      params.append('sort', sortBy);
      params.append('limit', '20');

      const response = await fetch(`/api/discover?${params}`);
      if (!response.ok) throw new Error('Failed to fetch');

      const data = await response.json();
      setResults(data.results);
      setHasMore(data.pagination.hasMore);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="glass-card p-6">
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by book title, author, or document name..."
              className="w-full pl-12 pr-4 py-3 glass-card border-0 focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-foreground/60" />
              <span className="text-sm font-semibold text-foreground/60">Filters:</span>
            </div>

            <select
              value={contentType}
              onChange={(e) => setContentType(e.target.value)}
              className="px-4 py-2 glass-button text-sm cursor-pointer"
            >
              <option value="">All Content Types</option>
              <option value="summary">Summary</option>
              <option value="insights">Insights</option>
              <option value="takeaways">Takeaways</option>
              <option value="quiz">Quiz</option>
              <option value="bookclub">Book Club</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 glass-button text-sm cursor-pointer"
            >
              <option value="recent">Most Recent</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="mt-4 text-foreground/60">Searching for content...</p>
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-16 glass-card">
            <BookOpen className="w-16 h-16 mx-auto mb-4 text-foreground/30" />
            <h3 className="text-xl font-semibold mb-2">No content found</h3>
            <p className="text-foreground/60">
              {searchQuery ? 'Try a different search term' : 'Be the first to share content!'}
            </p>
          </div>
        ) : (
          results.map((doc) => (
            <div key={doc.id} className="glass-card p-6 hover:shadow-2xl transition-all">
              <div className="flex items-start gap-4">
                {/* User Avatar */}
                <Link href={`/profile/${doc.user.username || doc.user.id}`}>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {doc.user.image ? (
                      <img src={doc.user.image} alt={doc.user.name} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-primary" />
                    )}
                  </div>
                </Link>

                {/* Content Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex-1">
                      <Link href={`/document/${doc.id}`}>
                        <h3 className="text-xl font-bold hover:text-primary transition-colors">
                          {doc.bookTitle || doc.title}
                        </h3>
                      </Link>
                      {doc.author && (
                        <p className="text-foreground/60">by {doc.author}</p>
                      )}
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="flex flex-wrap items-center gap-4 text-sm text-foreground/60 mb-3">
                    <Link
                      href={`/profile/${doc.user.username || doc.user.id}`}
                      className="flex items-center gap-2 hover:text-primary transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span>{doc.user.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-semibold">
                        {doc.user.points} pts
                      </span>
                    </Link>

                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{formatDate(new Date(doc.uploadedAt))}</span>
                    </div>
                  </div>

                  {/* Content Types and Votes */}
                  <div className="flex flex-wrap gap-2">
                    {doc.generatedContent.map((content) => (
                      <div
                        key={content.id}
                        className="px-3 py-1.5 glass-card flex items-center gap-3 text-sm"
                      >
                        <span className="font-semibold capitalize">{content.contentType}</span>
                        <div className="flex items-center gap-1">
                          <ThumbsUp className="w-3.5 h-3.5 text-green-600" />
                          <span className="text-green-600 font-semibold">{content.upvotes}</span>
                        </div>
                        <span
                          className={`font-bold ${
                            content.score > 0
                              ? 'text-green-600'
                              : content.score < 0
                              ? 'text-red-600'
                              : 'text-foreground/60'
                          }`}
                        >
                          {content.score > 0 ? '+' : ''}{content.score}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {hasMore && !isLoading && (
        <div className="text-center">
          <button className="glass-button px-8 py-3 font-semibold">
            Load More
          </button>
        </div>
      )}
    </div>
  );
}
