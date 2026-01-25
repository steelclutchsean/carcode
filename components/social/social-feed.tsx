'use client';

import { useState, useEffect } from 'react';
import { Users, Clock, BookOpen, User, TrendingUp, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { ContentActions } from './content-actions';

interface FeedItem {
  id: string;
  title: string;
  bookTitle?: string;
  author?: string;
  uploadedAt: Date;
  visibility: string;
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
    userVote: number;
  }>;
}

export function SocialFeed() {
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    fetchFeed();
  }, []);

  const fetchFeed = async (loadMore = false) => {
    setIsLoading(true);
    try {
      const currentOffset = loadMore ? offset : 0;
      const response = await fetch(`/api/feed?limit=20&offset=${currentOffset}`);

      if (!response.ok) throw new Error('Failed to fetch feed');

      const data = await response.json();

      if (loadMore) {
        setFeed((prev) => [...prev, ...data.feed]);
      } else {
        setFeed(data.feed);
      }

      setHasMore(data.pagination.hasMore);
      setOffset(currentOffset + data.feed.length);
    } catch (error) {
      console.error('Feed fetch error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadMore = () => {
    fetchFeed(true);
  };

  if (isLoading && feed.length === 0) {
    return (
      <div className="text-center py-12">
        <Loader2 className="w-8 h-8 mx-auto mb-4 text-primary animate-spin" />
        <p className="text-foreground/60">Loading your feed...</p>
      </div>
    );
  }

  if (feed.length === 0) {
    return (
      <div className="glass-card p-12 text-center">
        <Users className="w-16 h-16 mx-auto mb-4 text-foreground/30" />
        <h3 className="text-xl font-bold mb-2">Your feed is empty</h3>
        <p className="text-foreground/60 mb-6">
          Follow other users to see their content here!
        </p>
        <Link href="/discover" className="glass-button px-6 py-3 inline-block">
          Discover Content
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Feed Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Your Feed</h2>
            <p className="text-sm text-foreground/60">Content from people you follow</p>
          </div>
        </div>
      </div>

      {/* Feed Items */}
      <div className="space-y-4">
        {feed.map((item) => (
          <div key={item.id} className="glass-card p-6 hover:shadow-2xl transition-all">
            {/* User Info Header */}
            <div className="flex items-start gap-4 mb-4">
              <Link href={`/profile/${item.user.username || item.user.id}`}>
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {item.user.image ? (
                    <img
                      src={item.user.image}
                      alt={item.user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-6 h-6 text-primary" />
                  )}
                </div>
              </Link>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Link
                    href={`/profile/${item.user.username || item.user.id}`}
                    className="font-semibold hover:text-primary transition-colors"
                  >
                    {item.user.name}
                  </Link>
                  <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-semibold">
                    {item.user.points} pts
                  </span>
                  {item.visibility === 'followers' && (
                    <span className="px-2 py-0.5 rounded-full bg-glass-400/20 text-foreground/60 text-xs font-semibold">
                      Followers Only
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-foreground/60">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatDate(new Date(item.uploadedAt))}</span>
                </div>
              </div>
            </div>

            {/* Document Info */}
            <Link href={`/document/${item.id}`} className="block mb-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-glass-400/20 flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold hover:text-primary transition-colors mb-1">
                    {item.bookTitle || item.title}
                  </h3>
                  {item.author && (
                    <p className="text-sm text-foreground/60">by {item.author}</p>
                  )}
                </div>
              </div>
            </Link>

            {/* Generated Content */}
            <div className="space-y-3">
              {item.generatedContent.map((content) => (
                <div key={content.id} className="glass-card p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold capitalize">{content.contentType}</span>
                      <div
                        className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          content.score > 0
                            ? 'bg-green-500/20 text-green-600'
                            : content.score < 0
                            ? 'bg-red-500/20 text-red-600'
                            : 'bg-glass-400/20 text-foreground/60'
                        }`}
                      >
                        {content.score > 0 ? '+' : ''}
                        {content.score}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <ContentActions
                    contentId={content.id}
                    documentId={item.id}
                    initialUpvotes={content.upvotes}
                    initialDownvotes={content.downvotes}
                    initialUserVote={content.userVote}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Load More */}
      {hasMore && (
        <div className="text-center">
          <button
            onClick={loadMore}
            disabled={isLoading}
            className="glass-button px-8 py-3 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 inline-block mr-2 animate-spin" />
                Loading...
              </>
            ) : (
              'Load More'
            )}
          </button>
        </div>
      )}
    </div>
  );
}
