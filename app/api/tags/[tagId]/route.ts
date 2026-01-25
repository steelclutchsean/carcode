import { auth } from '@/auth';
import { db } from '@/lib/db';
import { tags, documentTags } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

// PATCH update a tag
export async function PATCH(
  request: NextRequest,
  { params }: { params: { tagId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, color } = body;

    // Verify tag belongs to user
    const tag = await db.query.tags.findFirst({
      where: and(eq(tags.id, params.tagId), eq(tags.userId, session.user.id)),
    });

    if (!tag) {
      return NextResponse.json({ error: 'Tag not found' }, { status: 404 });
    }

    // Check if new name conflicts with existing tag
    if (name && name.trim() !== tag.name) {
      const existingTag = await db.query.tags.findFirst({
        where: (tags, { and, eq }) =>
          and(
            eq(tags.userId, session.user.id),
            eq(tags.name, name.trim())
          ),
      });

      if (existingTag) {
        return NextResponse.json(
          { error: 'Tag with this name already exists' },
          { status: 400 }
        );
      }
    }

    const updates: any = {};
    if (name) updates.name = name.trim();
    if (color) updates.color = color;

    const updatedTag = await db
      .update(tags)
      .set(updates)
      .where(eq(tags.id, params.tagId))
      .returning();

    return NextResponse.json({ tag: updatedTag[0] });
  } catch (error) {
    console.error('Update tag error:', error);
    return NextResponse.json(
      { error: 'Failed to update tag' },
      { status: 500 }
    );
  }
}

// DELETE a tag
export async function DELETE(
  request: NextRequest,
  { params }: { params: { tagId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify tag belongs to user
    const tag = await db.query.tags.findFirst({
      where: and(eq(tags.id, params.tagId), eq(tags.userId, session.user.id)),
    });

    if (!tag) {
      return NextResponse.json({ error: 'Tag not found' }, { status: 404 });
    }

    // Delete all document-tag associations
    await db.delete(documentTags).where(eq(documentTags.tagId, params.tagId));

    // Delete the tag
    await db.delete(tags).where(eq(tags.id, params.tagId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete tag error:', error);
    return NextResponse.json(
      { error: 'Failed to delete tag' },
      { status: 500 }
    );
  }
}
