import { auth } from '@/auth';
import { db } from '@/lib/db';
import { tags } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

// GET all tags for the current user
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userTags = await db.query.tags.findMany({
      where: eq(tags.userId, session.user.id),
      orderBy: [desc(tags.createdAt)],
    });

    return NextResponse.json({ tags: userTags });
  } catch (error) {
    console.error('Fetch tags error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tags' },
      { status: 500 }
    );
  }
}

// POST create a new tag
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, color } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: 'Tag name is required' },
        { status: 400 }
      );
    }

    // Check if tag with same name already exists for this user
    const existingTag = await db.query.tags.findFirst({
      where: (tags, { and, eq }) =>
        and(eq(tags.userId, session.user.id), eq(tags.name, name.trim())),
    });

    if (existingTag) {
      return NextResponse.json(
        { error: 'Tag with this name already exists' },
        { status: 400 }
      );
    }

    const newTag = await db
      .insert(tags)
      .values({
        userId: session.user.id,
        name: name.trim(),
        color: color || '#3B82F6', // Default blue
      })
      .returning();

    return NextResponse.json({ tag: newTag[0] });
  } catch (error) {
    console.error('Create tag error:', error);
    return NextResponse.json(
      { error: 'Failed to create tag' },
      { status: 500 }
    );
  }
}
