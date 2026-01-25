import { auth } from '@/auth';
import { db } from '@/lib/db';
import { documents, generatedContent, users, contentVotes } from '@/lib/db/schema';
import { eq, sql, or, ilike, and, desc } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');
    const contentType = searchParams.get('type'); // summary, insights, etc.
    const sortBy = searchParams.get('sort') || 'recent'; // recent, popular, trending
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const session = await auth();

    // Base query for public documents
    let whereConditions: any = eq(documents.visibility, 'public');

    // If logged in, also include content from followed users set to 'followers'
    if (session?.user?.id) {
      whereConditions = or(
        eq(documents.visibility, 'public'),
        and(
          eq(documents.visibility, 'followers'),
          sql`${documents.userId} IN (
            SELECT following_id FROM follows WHERE follower_id = ${session.user.id}
          )`
        )
      );
    }

    // Add search query filter
    if (query) {
      whereConditions = and(
        whereConditions,
        or(
          ilike(documents.title, `%${query}%`),
          ilike(documents.bookTitle, `%${query}%`),
          ilike(documents.author, `%${query}%`)
        )
      );
    }

    // Fetch documents with generated content
    const results = await db.query.documents.findMany({
      where: whereConditions,
      limit,
      offset,
      orderBy: sortBy === 'recent' ? [desc(documents.uploadedAt)] : undefined,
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
          where: contentType
            ? eq(generatedContent.contentType, contentType as any)
            : undefined,
          with: {
            votes: true,
          },
        },
      },
    });

    // Calculate vote counts and sort if needed
    const enrichedResults = results.map((doc) => {
      const contentWithVotes = doc.generatedContent.map((content) => {
        const upvotes = content.votes.filter((v) => v.vote === 1).length;
        const downvotes = content.votes.filter((v) => v.vote === -1).length;
        const score = upvotes - downvotes;

        return {
          ...content,
          upvotes,
          downvotes,
          score,
          votes: undefined, // Remove detailed votes from response
        };
      });

      return {
        ...doc,
        generatedContent: contentWithVotes,
      };
    });

    // Sort by popularity if requested
    if (sortBy === 'popular') {
      enrichedResults.sort((a, b) => {
        const aScore = a.generatedContent.reduce((sum, c) => sum + c.score, 0);
        const bScore = b.generatedContent.reduce((sum, c) => sum + c.score, 0);
        return bScore - aScore;
      });
    }

    return NextResponse.json({
      results: enrichedResults,
      pagination: {
        limit,
        offset,
        hasMore: results.length === limit,
      },
    });
  } catch (error) {
    console.error('Discover error:', error);
    return NextResponse.json({ error: 'Failed to fetch content' }, { status: 500 });
  }
}
