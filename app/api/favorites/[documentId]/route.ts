import { auth } from '@/auth';
import { db } from '@/lib/db';
import { favorites, documents, contentVotes, generatedContent, users } from '@/lib/db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: { documentId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const documentId = params.documentId;

    // Check if document exists
    const document = await db.query.documents.findFirst({
      where: eq(documents.id, documentId),
      with: {
        generatedContent: true,
      },
    });

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Check if already favorited
    const existingFavorite = await db.query.favorites.findFirst({
      where: and(
        eq(favorites.userId, session.user.id),
        eq(favorites.documentId, documentId)
      ),
    });

    if (existingFavorite) {
      return NextResponse.json({ error: 'Already favorited' }, { status: 400 });
    }

    // Add to favorites
    await db.insert(favorites).values({
      userId: session.user.id,
      documentId,
    });

    // Automatically upvote all generated content from this document
    for (const content of document.generatedContent) {
      // Check if user already voted on this content
      const existingVote = await db.query.contentVotes.findFirst({
        where: and(
          eq(contentVotes.userId, session.user.id),
          eq(contentVotes.contentId, content.id)
        ),
      });

      if (!existingVote) {
        // Add upvote
        await db.insert(contentVotes).values({
          userId: session.user.id,
          contentId: content.id,
          vote: 1,
        });

        // Award points to content creator
        if (document.userId !== session.user.id) {
          await db
            .update(users)
            .set({ points: sql`${users.points} + 5` })
            .where(eq(users.id, document.userId));
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Favorite error:', error);
    return NextResponse.json({ error: 'Failed to favorite document' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { documentId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const documentId = params.documentId;

    // Remove from favorites
    await db
      .delete(favorites)
      .where(
        and(
          eq(favorites.userId, session.user.id),
          eq(favorites.documentId, documentId)
        )
      );

    // Note: We don't remove the upvotes automatically when unfavoriting
    // Users can manually change their votes if desired

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Unfavorite error:', error);
    return NextResponse.json({ error: 'Failed to unfavorite document' }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { documentId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ isFavorited: false });
    }

    const documentId = params.documentId;

    const favorite = await db.query.favorites.findFirst({
      where: and(
        eq(favorites.userId, session.user.id),
        eq(favorites.documentId, documentId)
      ),
    });

    return NextResponse.json({ isFavorited: !!favorite });
  } catch (error) {
    console.error('Check favorite error:', error);
    return NextResponse.json({ error: 'Failed to check favorite status' }, { status: 500 });
  }
}
