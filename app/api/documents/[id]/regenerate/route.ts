import { auth } from '@/auth';
import { db } from '@/lib/db';
import { documents, generatedContent } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import {
  generateSummary,
  generateInsights,
  generateTakeaways,
  generateQuiz,
} from '@/lib/services/ai-generator';

type ContentType = 'summary' | 'insights' | 'takeaways' | 'quiz';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { contentType } = await request.json();

    if (!contentType || !['summary', 'insights', 'takeaways', 'quiz'].includes(contentType)) {
      return NextResponse.json(
        { error: 'Invalid content type' },
        { status: 400 }
      );
    }

    const documentId = params.id;

    // Verify document ownership
    const document = await db.query.documents.findFirst({
      where: and(eq(documents.id, documentId), eq(documents.userId, session.user.id)),
    });

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Generate new content
    let newContent: any;
    let tokensUsed = 0;

    try {
      switch (contentType as ContentType) {
        case 'summary':
          newContent = await generateSummary(document.textContent);
          break;
        case 'insights':
          newContent = await generateInsights(document.textContent);
          break;
        case 'takeaways':
          newContent = await generateTakeaways(document.textContent);
          break;
        case 'quiz':
          newContent = await generateQuiz(document.textContent);
          break;
      }
    } catch (error) {
      console.error('Content generation error:', error);
      return NextResponse.json(
        { error: 'Failed to generate content' },
        { status: 500 }
      );
    }

    // Check if content already exists
    const existingContent = await db.query.generatedContent.findFirst({
      where: and(
        eq(generatedContent.documentId, documentId),
        eq(generatedContent.contentType, contentType)
      ),
    });

    let savedContent;

    if (existingContent) {
      // Update existing content
      [savedContent] = await db
        .update(generatedContent)
        .set({
          content: newContent,
          model: 'claude-3-5-sonnet-20241022',
          tokensUsed,
          generatedAt: new Date(),
        })
        .where(eq(generatedContent.id, existingContent.id))
        .returning();
    } else {
      // Insert new content
      [savedContent] = await db
        .insert(generatedContent)
        .values({
          documentId,
          contentType,
          content: newContent,
          model: 'claude-3-5-sonnet-20241022',
          tokensUsed,
        })
        .returning();
    }

    return NextResponse.json({
      success: true,
      content: savedContent,
    });
  } catch (error) {
    console.error('Regenerate error:', error);
    return NextResponse.json(
      { error: 'Failed to regenerate content' },
      { status: 500 }
    );
  }
}
