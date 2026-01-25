import { auth } from '@/auth';
import { db } from '@/lib/db';
import { documents } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { unlink } from 'fs/promises';
import { join } from 'path';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const documentId = params.id;

    // Find document and verify ownership
    const document = await db.query.documents.findFirst({
      where: and(eq(documents.id, documentId), eq(documents.userId, session.user.id)),
    });

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Delete file from filesystem
    try {
      const filePath = join(process.cwd(), 'public', document.filePath);
      await unlink(filePath);
    } catch (error) {
      console.error('Error deleting file:', error);
      // Continue even if file deletion fails
    }

    // Delete document from database (cascade will delete related records)
    await db.delete(documents).where(eq(documents.id, documentId));

    return NextResponse.json({
      success: true,
      message: 'Document deleted successfully',
    });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete document' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const documentId = params.id;
    const body = await request.json();
    const { title, visibility, author, bookTitle } = body;

    // Find document and verify ownership
    const document = await db.query.documents.findFirst({
      where: and(eq(documents.id, documentId), eq(documents.userId, session.user.id)),
    });

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Build update object
    const updateData: any = {};
    if (title !== undefined) {
      if (title.trim().length === 0) {
        return NextResponse.json({ error: 'Title cannot be empty' }, { status: 400 });
      }
      updateData.title = title.trim();
    }
    if (visibility !== undefined) {
      if (!['private', 'public', 'followers'].includes(visibility)) {
        return NextResponse.json({ error: 'Invalid visibility value' }, { status: 400 });
      }
      updateData.visibility = visibility;
    }
    if (author !== undefined) updateData.author = author.trim();
    if (bookTitle !== undefined) updateData.bookTitle = bookTitle.trim();

    // Update document
    const [updated] = await db
      .update(documents)
      .set(updateData)
      .where(eq(documents.id, documentId))
      .returning();

    return NextResponse.json({
      success: true,
      document: updated,
    });
  } catch (error) {
    console.error('Update error:', error);
    return NextResponse.json(
      { error: 'Failed to update document' },
      { status: 500 }
    );
  }
}
