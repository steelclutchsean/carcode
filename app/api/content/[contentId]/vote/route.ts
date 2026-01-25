import { auth } from '@/auth';
import { db } from '@/lib/db';
import { contentVotes, generatedContent, users, achievements } from '@/lib/db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: { contentId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { vote } = await request.json(); // 1 for upvote, -1 for downvote, 0 to remove vote

    if (![1, -1, 0].includes(vote)) {
      return NextResponse.json({ error: 'Invalid vote value' }, { status: 400 });
    }

    const contentId = params.contentId;

    // Check if content exists
    const content = await db.query.generatedContent.findFirst({
      where: eq(generatedContent.id, contentId),
      with: {
        document: {
          with: {
            user: true,
          },
        },
      },
    });

    if (!content) {
      return NextResponse.json({ error: 'Content not found' }, { status: 404 });
    }

    // Check if user already voted
    const existingVote = await db.query.contentVotes.findFirst({
      where: and(
        eq(contentVotes.userId, session.user.id),
        eq(contentVotes.contentId, contentId)
      ),
    });

    if (vote === 0) {
      // Remove vote
      if (existingVote) {
        await db
          .delete(contentVotes)
          .where(eq(contentVotes.id, existingVote.id));
      }
    } else if (existingVote) {
      // Update existing vote
      await db
        .update(contentVotes)
        .set({ vote, updatedAt: new Date() })
        .where(eq(contentVotes.id, existingVote.id));
    } else {
      // Create new vote
      await db.insert(contentVotes).values({
        userId: session.user.id,
        contentId,
        vote,
      });

      // Award points to content creator if upvote
      if (vote === 1 && content.document.userId !== session.user.id) {
        const creator = content.document.user;
        const newPoints = (creator.points || 0) + 5;

        await db
          .update(users)
          .set({ points: newPoints })
          .where(eq(users.id, creator.id));

        // Check for upvote milestones
        const totalUpvotes = await db.query.contentVotes.findMany({
          where: and(
            eq(contentVotes.vote, 1),
            sql`${contentVotes.contentId} IN (
              SELECT id FROM generated_content
              WHERE document_id IN (
                SELECT id FROM documents WHERE user_id = ${creator.id}
              )
            )`
          ),
        });

        const upvoteCount = totalUpvotes.length;

        if (upvoteCount === 10) {
          await db.insert(achievements).values({
            userId: creator.id,
            type: '10_upvotes',
            title: 'Rising Star',
            description: 'Received 10 upvotes on your content',
            points: 50,
          });

          await db
            .update(users)
            .set({ points: newPoints + 50 })
            .where(eq(users.id, creator.id));
        } else if (upvoteCount === 100) {
          await db.insert(achievements).values({
            userId: creator.id,
            type: '100_upvotes',
            title: 'Content Master',
            description: 'Received 100 upvotes on your content',
            points: 500,
          });

          await db
            .update(users)
            .set({ points: newPoints + 500 })
            .where(eq(users.id, creator.id));
        }
      }
    }

    // Get updated vote counts
    const votes = await db.query.contentVotes.findMany({
      where: eq(contentVotes.contentId, contentId),
    });

    const upvotes = votes.filter((v) => v.vote === 1).length;
    const downvotes = votes.filter((v) => v.vote === -1).length;

    return NextResponse.json({
      success: true,
      upvotes,
      downvotes,
      userVote: vote,
    });
  } catch (error) {
    console.error('Vote error:', error);
    return NextResponse.json({ error: 'Failed to record vote' }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { contentId: string } }
) {
  try {
    const session = await auth();
    const contentId = params.contentId;

    // Get vote counts
    const votes = await db.query.contentVotes.findMany({
      where: eq(contentVotes.contentId, contentId),
    });

    const upvotes = votes.filter((v) => v.vote === 1).length;
    const downvotes = votes.filter((v) => v.vote === -1).length;

    let userVote = 0;
    if (session?.user?.id) {
      const myVote = votes.find((v) => v.userId === session.user.id);
      userVote = myVote?.vote || 0;
    }

    return NextResponse.json({
      upvotes,
      downvotes,
      userVote,
    });
  } catch (error) {
    console.error('Get votes error:', error);
    return NextResponse.json({ error: 'Failed to get votes' }, { status: 500 });
  }
}
