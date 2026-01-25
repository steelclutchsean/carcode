import { auth } from '@/auth';
import { db } from '@/lib/db';
import { users, documents, follows, achievements, contentVotes, generatedContent } from '@/lib/db/schema';
import { eq, and, desc, sql } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { identifier: string } }
) {
  try {
    const session = await auth();
    const identifier = params.identifier;

    // Find user by username or ID
    const user = await db.query.users.findFirst({
      where: (users, { or, eq }) =>
        or(eq(users.username, identifier), eq(users.id, identifier)),
      columns: {
        id: true,
        name: true,
        username: true,
        email: true,
        image: true,
        bio: true,
        points: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get follower count
    const followerCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(follows)
      .where(eq(follows.followingId, user.id));

    // Get following count
    const followingCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(follows)
      .where(eq(follows.followerId, user.id));

    // Get document count
    const documentCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(documents)
      .where(eq(documents.userId, user.id));

    // Check if current user is following this profile
    let isFollowing = false;
    if (session?.user?.id && session.user.id !== user.id) {
      const followRelation = await db.query.follows.findFirst({
        where: and(
          eq(follows.followerId, session.user.id),
          eq(follows.followingId, user.id)
        ),
      });
      isFollowing = !!followRelation;
    }

    // Get user's achievements
    const userAchievements = await db.query.achievements.findMany({
      where: eq(achievements.userId, user.id),
      orderBy: [desc(achievements.earnedAt)],
      limit: 10,
    });

    // Get recent public documents
    const recentDocuments = await db.query.documents.findMany({
      where: and(
        eq(documents.userId, user.id),
        // Only show public documents, or followers/private if viewing own profile
        session?.user?.id === user.id
          ? undefined
          : eq(documents.visibility, 'public')
      ),
      with: {
        generatedContent: {
          with: {
            votes: true,
          },
        },
      },
      orderBy: [desc(documents.uploadedAt)],
      limit: 10,
    });

    // Calculate total votes received
    let totalUpvotes = 0;
    let totalDownvotes = 0;

    for (const doc of recentDocuments) {
      for (const content of doc.generatedContent) {
        totalUpvotes += content.votes.filter((v) => v.vote === 1).length;
        totalDownvotes += content.votes.filter((v) => v.vote === -1).length;
      }
    }

    // Enrich documents with vote counts
    const enrichedDocuments = recentDocuments.map((doc) => {
      const contentWithVotes = doc.generatedContent.map((content) => {
        const upvotes = content.votes.filter((v) => v.vote === 1).length;
        const downvotes = content.votes.filter((v) => v.vote === -1).length;
        const score = upvotes - downvotes;

        return {
          id: content.id,
          contentType: content.contentType,
          upvotes,
          downvotes,
          score,
        };
      });

      return {
        id: doc.id,
        title: doc.title,
        bookTitle: doc.bookTitle,
        author: doc.author,
        uploadedAt: doc.uploadedAt,
        visibility: doc.visibility,
        generatedContent: contentWithVotes,
      };
    });

    const profile = {
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        image: user.image,
        bio: user.bio,
        points: user.points,
        createdAt: user.createdAt,
      },
      stats: {
        followers: followerCount[0]?.count || 0,
        following: followingCount[0]?.count || 0,
        documents: documentCount[0]?.count || 0,
        totalUpvotes,
        totalDownvotes,
      },
      isFollowing,
      isOwnProfile: session?.user?.id === user.id,
      achievements: userAchievements,
      recentDocuments: enrichedDocuments,
    };

    return NextResponse.json(profile);
  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    );
  }
}
