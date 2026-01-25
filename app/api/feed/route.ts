import { auth } from '@/auth';
import { db } from '@/lib/db';
import { documents, users, generatedContent, follows, contentVotes } from '@/lib/db/schema';
import { eq, desc, inArray, and, or, sql } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Get list of users the current user follows
    const followedUsers = await db.query.follows.findMany({
      where: eq(follows.followerId, session.user.id),
      columns: {
        followingId: true,
      },
    });

    const followedUserIds = followedUsers.map((f) => f.followingId);

    // If not following anyone, return empty feed
    if (followedUserIds.length === 0) {
      return NextResponse.json({
        feed: [],
        pagination: {
          limit,
          offset,
          hasMore: false,
        },
      });
    }

    // Fetch documents from followed users
    // Only show public or followers-only content
    const results = await db.query.documents.findMany({
      where: and(
        inArray(documents.userId, followedUserIds),
        or(
          eq(documents.visibility, 'public'),
          eq(documents.visibility, 'followers')
        )
      ),
      with: {
        user: {
          columns: {
            id: true,
            name: true,
            username: true,
            image: true,
            points: true,
          },
        },
        generatedContent: {
          with: {
            votes: true,
          },
        },
      },
      orderBy: [desc(documents.uploadedAt)],
      limit: limit + 1, // Fetch one extra to check if there are more
      offset,
    });

    const hasMore = results.length > limit;
    const feed = results.slice(0, limit);

    // Enrich with vote counts and user's vote status
    const enrichedFeed = feed.map((doc) => {
      const contentWithVotes = doc.generatedContent.map((content) => {
        const upvotes = content.votes.filter((v) => v.vote === 1).length;
        const downvotes = content.votes.filter((v) => v.vote === -1).length;
        const score = upvotes - downvotes;
        const userVote = content.votes.find((v) => v.userId === session.user.id)?.vote || 0;

        return {
          id: content.id,
          contentType: content.contentType,
          upvotes,
          downvotes,
          score,
          userVote,
        };
      });

      return {
        id: doc.id,
        title: doc.title,
        bookTitle: doc.bookTitle,
        author: doc.author,
        uploadedAt: doc.uploadedAt,
        visibility: doc.visibility,
        user: doc.user,
        generatedContent: contentWithVotes,
      };
    });

    return NextResponse.json({
      feed: enrichedFeed,
      pagination: {
        limit,
        offset,
        hasMore,
      },
    });
  } catch (error) {
    console.error('Feed error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch feed' },
      { status: 500 }
    );
  }
}
