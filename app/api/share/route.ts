import { auth } from '@/auth';
import { db } from '@/lib/db';
import { shareableLinks, generatedContent } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import bcrypt from 'bcryptjs';

// POST create a new shareable link
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { contentId, password, expiresInDays } = body;

    if (!contentId) {
      return NextResponse.json(
        { error: 'Content ID is required' },
        { status: 400 }
      );
    }

    // Verify content exists and belongs to user
    const content = await db.query.generatedContent.findFirst({
      where: eq(generatedContent.id, contentId),
      with: {
        document: true,
      },
    });

    if (!content || content.document.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Content not found or unauthorized' },
        { status: 404 }
      );
    }

    // Generate unique slug
    const slug = nanoid(10); // Generate a 10-character unique ID

    // Hash password if provided
    const hashedPassword = password
      ? await bcrypt.hash(password, 10)
      : null;

    // Calculate expiration if specified
    const expiresAt = expiresInDays
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
      : null;

    // Create shareable link
    const [link] = await db
      .insert(shareableLinks)
      .values({
        userId: session.user.id,
        contentId,
        slug,
        password: hashedPassword,
        expiresAt,
      })
      .returning();

    return NextResponse.json({
      link: {
        id: link.id,
        slug: link.slug,
        url: `${process.env.NEXT_PUBLIC_APP_URL}/share/${link.slug}`,
        expiresAt: link.expiresAt,
        hasPassword: !!password,
      },
    });
  } catch (error) {
    console.error('Create shareable link error:', error);
    return NextResponse.json(
      { error: 'Failed to create shareable link' },
      { status: 500 }
    );
  }
}

// GET list user's shareable links
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const links = await db.query.shareableLinks.findMany({
      where: eq(shareableLinks.userId, session.user.id),
      with: {
        content: {
          with: {
            document: true,
          },
        },
      },
      orderBy: (shareableLinks, { desc }) => [desc(shareableLinks.createdAt)],
    });

    return NextResponse.json({ links });
  } catch (error) {
    console.error('Fetch shareable links error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch shareable links' },
      { status: 500 }
    );
  }
}
