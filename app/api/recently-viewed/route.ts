import { auth } from '@/auth';
import { db } from '@/lib/db';
import { recentlyViewed } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');

    // Fetch recently viewed documents
    const recentViews = await db.query.recentlyViewed.findMany({
      where: eq(recentlyViewed.userId, session.user.id),
      with: {
        document: true,
      },
      orderBy: [desc(recentlyViewed.viewedAt)],
      limit,
    });

    const documents = recentViews.map((view) => ({
      ...view.document,
      viewedAt: view.viewedAt,
    }));

    return NextResponse.json({ documents });
  } catch (error) {
    console.error('Fetch recently viewed error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recently viewed documents' },
      { status: 500 }
    );
  }
}
