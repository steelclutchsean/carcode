'use client';

import { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown, Star, Share2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

interface ContentActionsProps {
  contentId: string;
  documentId: string;
  initialUpvotes?: number;
  initialDownvotes?: number;
  initialUserVote?: number;
  initialIsFavorited?: boolean;
}

export function ContentActions({
  contentId,
  documentId,
  initialUpvotes = 0,
  initialDownvotes = 0,
  initialUserVote = 0,
  initialIsFavorited = false,
}: ContentActionsProps) {
  const router = useRouter();
  const [upvotes, setUpvotes] = useState(initialUpvotes);
  const [downvotes, setDownvotes] = useState(initialDownvotes);
  const [userVote, setUserVote] = useState(initialUserVote);
  const [isFavorited, setIsFavorited] = useState(initialIsFavorited);
  const [isVoting, setIsVoting] = useState(false);
  const [isFavoriting, setIsFavoriting] = useState(false);

  const handleVote = async (vote: number) => {
    setIsVoting(true);
    try {
      // If clicking the same vote, remove it
      const newVote = userVote === vote ? 0 : vote;

      const response = await fetch(`/api/content/${contentId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vote: newVote }),
      });

      if (!response.ok) {
        throw new Error('Failed to vote');
      }

      const data = await response.json();
      setUpvotes(data.upvotes);
      setDownvotes(data.downvotes);
      setUserVote(data.userVote);

      toast({
        variant: 'success',
        title: newVote === 0 ? 'Vote removed' : newVote === 1 ? 'Upvoted!' : 'Downvoted',
        description: newVote === 0 ? 'Your vote has been removed' : 'Thank you for your feedback!',
      });
    } catch (error) {
      console.error('Vote error:', error);
      toast({
        variant: 'error',
        title: 'Vote failed',
        description: 'Could not record your vote. Please try again.',
      });
    } finally {
      setIsVoting(false);
    }
  };

  const handleFavorite = async () => {
    setIsFavoriting(true);
    try {
      const method = isFavorited ? 'DELETE' : 'POST';
      const response = await fetch(`/api/favorites/${documentId}`, {
        method,
      });

      if (!response.ok) {
        throw new Error('Failed to favorite');
      }

      setIsFavorited(!isFavorited);

      // If favoriting, it auto-upvotes, so refresh vote counts
      if (!isFavorited) {
        const voteResponse = await fetch(`/api/content/${contentId}/vote`);
        if (voteResponse.ok) {
          const voteData = await voteResponse.json();
          setUpvotes(voteData.upvotes);
          setUserVote(voteData.userVote);
        }
      }

      toast({
        variant: 'success',
        title: isFavorited ? 'Removed from favorites' : 'Added to favorites!',
        description: isFavorited
          ? 'Document removed from your favorites'
          : 'Document saved to your favorites and auto-upvoted',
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
      setIsFavoriting(false);
    }
  };

  const handleShare = async () => {
    // Copy link to clipboard
    const url = `${window.location.origin}/document/${documentId}`;
    try {
      await navigator.clipboard.writeText(url);
      toast({
        variant: 'success',
        title: 'Link copied!',
        description: 'Document link copied to clipboard',
      });
    } catch (error) {
      toast({
        variant: 'error',
        title: 'Copy failed',
        description: 'Could not copy link. Please try again.',
      });
    }
  };

  const score = upvotes - downvotes;

  return (
    <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
      {/* Upvote */}
      <button
        onClick={() => handleVote(1)}
        disabled={isVoting}
        className={`glass-button flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 transition-all ${
          userVote === 1
            ? 'bg-green-500/20 text-green-600 border-green-500/50'
            : 'hover:bg-green-500/10 hover:text-green-600'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
        title="Upvote"
      >
        <ThumbsUp className="w-4 h-4" />
        <span className="font-semibold text-sm">{upvotes}</span>
      </button>

      {/* Downvote */}
      <button
        onClick={() => handleVote(-1)}
        disabled={isVoting}
        className={`glass-button flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 transition-all ${
          userVote === -1
            ? 'bg-red-500/20 text-red-600 border-red-500/50'
            : 'hover:bg-red-500/10 hover:text-red-600'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
        title="Downvote"
      >
        <ThumbsDown className="w-4 h-4" />
        <span className="font-semibold text-sm">{downvotes}</span>
      </button>

      {/* Score */}
      <div className="px-2 sm:px-3 py-2 glass-card flex items-center gap-1 sm:gap-2">
        <span className="text-xs text-foreground/60 hidden sm:inline">Score:</span>
        <span className={`font-bold text-sm ${score > 0 ? 'text-green-600' : score < 0 ? 'text-red-600' : ''}`}>
          {score > 0 ? '+' : ''}{score}
        </span>
      </div>

      {/* Favorite */}
      <button
        onClick={handleFavorite}
        disabled={isFavoriting}
        className={`glass-button flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 transition-all ${
          isFavorited
            ? 'bg-yellow-500/20 text-yellow-600 border-yellow-500/50'
            : 'hover:bg-yellow-500/10 hover:text-yellow-600'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
        title={isFavorited ? 'Remove from favorites' : 'Add to favorites (auto-upvotes)'}
      >
        <Star className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
        <span className="text-xs sm:text-sm hidden sm:inline">{isFavorited ? 'Favorited' : 'Favorite'}</span>
      </button>

      {/* Share */}
      <button
        onClick={handleShare}
        className="glass-button flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 hover:bg-primary/10 hover:text-primary transition-all"
        title="Share document"
      >
        <Share2 className="w-4 h-4" />
        <span className="text-xs sm:text-sm hidden sm:inline">Share</span>
      </button>
    </div>
  );
}
