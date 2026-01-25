import { auth } from '@/auth';
import { db } from '@/lib/db';
import { recentlyViewed, documents } from '@/lib/db/schema';
import { eq, and, desc } from 'drizzle-orm';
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
    });

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Check if this view already exists
    const existingView = await db.query.recentlyViewed.findFirst({
      where: and(
        eq(recentlyViewed.userId, session.user.id),
        eq(recentlyViewed.documentId, documentId)
      ),
    });

    if (existingView) {
      // Update the viewedAt timestamp
      await db
        .update(recentlyViewed)
        .set({ viewedAt: new Date() })
        .where(eq(recentlyViewed.id, existingView.id));
    } else {
      // Create new view record
      await db.insert(recentlyViewed).values({
        userId: session.user.id,
        documentId,
      });

      // Keep only the most recent 50 views
      const allViews = await db.query.recentlyViewed.findMany({
        where: eq(recentlyViewed.userId, session.user.id),
        orderBy: [desc(recentlyViewed.viewedAt)],
      });

      if (allViews.length > 50) {
        const viewsToDelete = allViews.slice(50);
        for (const view of viewsToDelete) {
          await db.delete(recentlyViewed).where(eq(recentlyViewed.id, view.id));
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Track view error:', error);
    return NextResponse.json(
      { error: 'Failed to track view' },
      { status: 500 }
    );
  }
}
