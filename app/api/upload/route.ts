import { auth } from '@/auth';
import { db } from '@/lib/db';
import { documents, generatedContent } from '@/lib/db/schema';
import { parseDocument } from '@/lib/services/document-parser';
import { generateContent } from '@/lib/services/ai-generator';
import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export const runtime = 'nodejs';
export const maxDuration = 60; // 60 seconds for Vercel

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const contentTypesStr = formData.get('contentTypes') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file type
    const fileType = file.name.split('.').pop()?.toLowerCase();
    if (!fileType || !['pdf', 'epub', 'docx', 'txt'].includes(fileType)) {
      return NextResponse.json({ error: 'Unsupported file type' }, { status: 400 });
    }

    // Validate file size (50MB)
    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large (max 50MB)' }, { status: 400 });
    }

    // Parse content types
    let contentTypes = { summary: true, insights: true, takeaways: true, quiz: true };
    if (contentTypesStr) {
      try {
        contentTypes = JSON.parse(contentTypesStr);
      } catch (error) {
        console.error('Failed to parse content types:', error);
      }
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Parse document to extract text
    console.log('Parsing document...');
    const parsedDoc = await parseDocument(buffer, fileType);

    if (!parsedDoc.text || parsedDoc.text.trim().length === 0) {
      return NextResponse.json(
        { error: 'No text content found in document' },
        { status: 400 }
      );
    }

    // Save file to disk
    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }

    const fileName = `${Date.now()}-${file.name}`;
    const filePath = join(uploadsDir, fileName);
    await writeFile(filePath, buffer);

    // Create document record
    const title = file.name.replace(/\.[^/.]+$/, ''); // Remove extension
    const [document] = await db
      .insert(documents)
      .values({
        userId: session.user.id,
        title,
        filePath: `/uploads/${fileName}`,
        fileType: fileType as any,
        fileSize: file.size,
        pageCount: parsedDoc.pageCount,
        textContent: parsedDoc.text,
      })
      .returning();

    // Generate AI content
    console.log('Generating AI content...');
    const generatedResults = await generateContent(parsedDoc.text, contentTypes);

    // Save generated content to database
    const contentPromises = [];

    if (generatedResults.summary) {
      contentPromises.push(
        db.insert(generatedContent).values({
          documentId: document.id,
          contentType: 'summary',
          content: generatedResults.summary,
          model: 'claude-3-5-sonnet-20241022',
          tokensUsed: 0, // We can add token tracking later
        })
      );
    }

    if (generatedResults.insights) {
      contentPromises.push(
        db.insert(generatedContent).values({
          documentId: document.id,
          contentType: 'insights',
          content: generatedResults.insights,
          model: 'claude-3-5-sonnet-20241022',
          tokensUsed: 0,
        })
      );
    }

    if (generatedResults.takeaways) {
      contentPromises.push(
        db.insert(generatedContent).values({
          documentId: document.id,
          contentType: 'takeaways',
          content: generatedResults.takeaways,
          model: 'claude-3-5-sonnet-20241022',
          tokensUsed: 0,
        })
      );
    }

    if (generatedResults.quiz) {
      contentPromises.push(
        db.insert(generatedContent).values({
          documentId: document.id,
          contentType: 'quiz',
          content: generatedResults.quiz,
          model: 'claude-3-5-sonnet-20241022',
          tokensUsed: 0,
        })
      );
    }

    await Promise.all(contentPromises);

    return NextResponse.json({
      success: true,
      documentId: document.id,
      message: 'Document uploaded and processed successfully',
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process document', details: (error as Error).message },
      { status: 500 }
    );
  }
}
