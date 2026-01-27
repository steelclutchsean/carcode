import { auth } from '@/auth';
import { db } from '@/lib/db';
import { documents, generatedContent, quizAttempts, favorites, contentVotes } from '@/lib/db/schema';
import { eq, sql, desc, and, gte } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Total documents
    const totalDocs = await db
      .select({ count: sql<number>`count(*)` })
      .from(documents)
      .where(eq(documents.userId, session.user.id));

    // Total generated content
    const totalContent = await db
      .select({ count: sql<number>`count(*)` })
      .from(generatedContent)
      .innerJoin(documents, eq(generatedContent.documentId, documents.id))
      .where(eq(documents.userId, session.user.id));

    // Quiz attempts
    const totalQuizAttempts = await db
      .select({ count: sql<number>`count(*)` })
      .from(quizAttempts)
      .where(eq(quizAttempts.userId, session.user.id));

    // Average quiz score
    const avgQuizScore = await db
      .select({ avg: sql<number>`avg(score::float / total_questions * 100)` })
      .from(quizAttempts)
      .where(eq(quizAttempts.userId, session.user.id));

    // Favorites count
    const totalFavorites = await db
      .select({ count: sql<number>`count(*)` })
      .from(favorites)
      .where(eq(favorites.userId, session.user.id));

    // Content by type
    const contentByType = await db
      .select({
        type: generatedContent.contentType,
        count: sql<number>`count(*)`,
      })
      .from(generatedContent)
      .innerJoin(documents, eq(generatedContent.documentId, documents.id))
      .where(eq(documents.userId, session.user.id))
      .groupBy(generatedContent.contentType);

    // Documents by file type
    const docsByFileType = await db
      .select({
        type: documents.fileType,
        count: sql<number>`count(*)`,
      })
      .from(documents)
      .where(eq(documents.userId, session.user.id))
      .groupBy(documents.fileType);

    // Recent activity (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentDocs = await db
      .select({ count: sql<number>`count(*)` })
      .from(documents)
      .where(
        and(
          eq(documents.userId, session.user.id),
          gte(documents.uploadedAt, thirtyDaysAgo)
        )
      );

    const recentContent = await db
      .select({ count: sql<number>`count(*)` })
      .from(generatedContent)
      .innerJoin(documents, eq(generatedContent.documentId, documents.id))
      .where(
        and(
          eq(documents.userId, session.user.id),
          gte(generatedContent.generatedAt, thirtyDaysAgo)
        )
      );

    // Total upvotes received on user's content
    const totalUpvotes = await db
      .select({ count: sql<number>`count(*)` })
      .from(contentVotes)
      .innerJoin(generatedContent, eq(contentVotes.contentId, generatedContent.id))
      .innerJoin(documents, eq(generatedContent.documentId, documents.id))
      .where(
        and(
          eq(documents.userId, session.user.id),
          eq(contentVotes.vote, 1)
        )
      );

    // Most popular content
    const popularContent = await db
      .select({
        id: generatedContent.id,
        type: generatedContent.contentType,
        documentTitle: documents.title,
        upvotes: sql<number>`count(case when ${contentVotes.vote} = 1 then 1 end)`,
      })
      .from(generatedContent)
      .innerJoin(documents, eq(generatedContent.documentId, documents.id))
      .leftJoin(contentVotes, eq(contentVotes.contentId, generatedContent.id))
      .where(eq(documents.userId, session.user.id))
      .groupBy(generatedContent.id, generatedContent.contentType, documents.title)
      .orderBy(desc(sql`count(case when ${contentVotes.vote} = 1 then 1 end)`))
      .limit(5);

    return NextResponse.json({
      overview: {
        totalDocuments: totalDocs[0]?.count || 0,
        totalContent: totalContent[0]?.count || 0,
        totalQuizAttempts: totalQuizAttempts[0]?.count || 0,
        averageQuizScore: Math.round(avgQuizScore[0]?.avg || 0),
        totalFavorites: totalFavorites[0]?.count || 0,
        totalUpvotes: totalUpvotes[0]?.count || 0,
      },
      recentActivity: {
        documentsLast30Days: recentDocs[0]?.count || 0,
        contentLast30Days: recentContent[0]?.count || 0,
      },
      contentByType: contentByType.map((item) => ({
        type: item.type,
        count: item.count,
      })),
      documentsByFileType: docsByFileType.map((item) => ({
        type: item.type,
        count: item.count,
      })),
      popularContent: popularContent.map((item) => ({
        id: item.id,
        type: item.type,
        documentTitle: item.documentTitle,
        upvotes: item.upvotes,
      })),
    });
  } catch (error) {
    console.error('Analytics fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
