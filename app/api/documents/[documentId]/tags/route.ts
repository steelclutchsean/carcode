import { auth } from '@/auth';
import { db } from '@/lib/db';
import { documents, tags, documentTags } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

// GET all tags for a document
export async function GET(
  request: NextRequest,
  { params }: { params: { documentId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify document belongs to user
    const document = await db.query.documents.findFirst({
      where: and(
        eq(documents.id, params.documentId),
        eq(documents.userId, session.user.id)
      ),
    });

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Fetch tags for this document
    const docTags = await db.query.documentTags.findMany({
      where: eq(documentTags.documentId, params.documentId),
      with: {
        tag: true,
      },
    });

    const tagList = docTags.map((dt) => dt.tag);

    return NextResponse.json({ tags: tagList });
  } catch (error) {
    console.error('Fetch document tags error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch document tags' },
      { status: 500 }
    );
  }
}

// POST add a tag to a document
export async function POST(
  request: NextRequest,
  { params }: { params: { documentId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { tagId } = body;

    if (!tagId) {
      return NextResponse.json(
        { error: 'Tag ID is required' },
        { status: 400 }
      );
    }

    // Verify document belongs to user
    const document = await db.query.documents.findFirst({
      where: and(
        eq(documents.id, params.documentId),
        eq(documents.userId, session.user.id)
      ),
    });

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Verify tag belongs to user
    const tag = await db.query.tags.findFirst({
      where: and(eq(tags.id, tagId), eq(tags.userId, session.user.id)),
    });

    if (!tag) {
      return NextResponse.json({ error: 'Tag not found' }, { status: 404 });
    }

    // Check if association already exists
    const existing = await db.query.documentTags.findFirst({
      where: and(
        eq(documentTags.documentId, params.documentId),
        eq(documentTags.tagId, tagId)
      ),
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Tag already added to document' },
        { status: 400 }
      );
    }

    // Create association
    await db.insert(documentTags).values({
      documentId: params.documentId,
      tagId,
    });

    return NextResponse.json({ success: true, tag });
  } catch (error) {
    console.error('Add tag to document error:', error);
    return NextResponse.json(
      { error: 'Failed to add tag to document' },
      { status: 500 }
    );
  }
}

// DELETE remove a tag from a document
export async function DELETE(
  request: NextRequest,
  { params }: { params: { documentId: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const tagId = searchParams.get('tagId');

    if (!tagId) {
      return NextResponse.json(
        { error: 'Tag ID is required' },
        { status: 400 }
      );
    }

    // Verify document belongs to user
    const document = await db.query.documents.findFirst({
      where: and(
        eq(documents.id, params.documentId),
        eq(documents.userId, session.user.id)
      ),
    });

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Delete association
    await db
      .delete(documentTags)
      .where(
        and(
          eq(documentTags.documentId, params.documentId),
          eq(documentTags.tagId, tagId)
        )
      );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Remove tag from document error:', error);
    return NextResponse.json(
      { error: 'Failed to remove tag from document' },
      { status: 500 }
    );
  }
}
