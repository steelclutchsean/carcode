import { auth } from '@/auth';
import { db } from '@/lib/db';
import { shareableLinks } from '@/lib/db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

// GET view shareable link content (public access with optional password)
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { searchParams } = new URL(request.url);
    const password = searchParams.get('password');

    // Find the link
    const link = await db.query.shareableLinks.findFirst({
      where: eq(shareableLinks.slug, params.slug),
      with: {
        content: {
          with: {
            document: {
              with: {
                user: true,
              },
            },
          },
        },
      },
    });

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    // Check if link is active
    if (!link.isActive) {
      return NextResponse.json(
        { error: 'This link has been disabled' },
        { status: 403 }
      );
    }

    // Check if link has expired
    if (link.expiresAt && new Date(link.expiresAt) < new Date()) {
      return NextResponse.json(
        { error: 'This link has expired' },
        { status: 410 }
      );
    }

    // Check password if required
    if (link.password) {
      if (!password) {
        return NextResponse.json(
          { error: 'Password required', requiresPassword: true },
          { status: 401 }
        );
      }

      const passwordMatch = await bcrypt.compare(password, link.password);
      if (!passwordMatch) {
        return NextResponse.json(
          { error: 'Incorrect password', requiresPassword: true },
          { status: 401 }
        );
      }
    }

    // Increment view count
    await db
      .update(shareableLinks)
      .set({ viewCount: sql`${shareableLinks.viewCount} + 1` })
      .where(eq(shareableLinks.id, link.id));

    return NextResponse.json({
      content: link.content,
      document: link.content.document,
      creator: {
        name: link.content.document.user.name,
        username: link.content.document.user.username,
        image: link.content.document.user.image,
      },
      viewCount: link.viewCount + 1,
    });
  } catch (error) {
    console.error('View shareable link error:', error);
    return NextResponse.json(
      { error: 'Failed to view shared content' },
      { status: 500 }
    );
  }
}

// DELETE a shareable link (owner only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Find and verify ownership
    const link = await db.query.shareableLinks.findFirst({
      where: eq(shareableLinks.slug, params.slug),
    });

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    if (link.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Delete the link
    await db
      .delete(shareableLinks)
      .where(eq(shareableLinks.id, link.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete shareable link error:', error);
    return NextResponse.json(
      { error: 'Failed to delete shareable link' },
      { status: 500 }
    );
  }
}

// PATCH update shareable link (owner only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { isActive, password, expiresInDays } = body;

    // Find and verify ownership
    const link = await db.query.shareableLinks.findFirst({
      where: eq(shareableLinks.slug, params.slug),
    });

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    if (link.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Prepare update data
    const updateData: any = { updatedAt: new Date() };

    if (typeof isActive !== 'undefined') {
      updateData.isActive = isActive ? 1 : 0;
    }

    if (password !== undefined) {
      updateData.password = password
        ? await bcrypt.hash(password, 10)
        : null;
    }

    if (expiresInDays !== undefined) {
      updateData.expiresAt = expiresInDays
        ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
        : null;
    }

    // Update the link
    const [updatedLink] = await db
      .update(shareableLinks)
      .set(updateData)
      .where(eq(shareableLinks.id, link.id))
      .returning();

    return NextResponse.json({ link: updatedLink });
  } catch (error) {
    console.error('Update shareable link error:', error);
    return NextResponse.json(
      { error: 'Failed to update shareable link' },
      { status: 500 }
    );
  }
}
