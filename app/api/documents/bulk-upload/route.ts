import { auth } from '@/auth';
import { db } from '@/lib/db';
import { documents } from '@/lib/db/schema';
import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { parseDocument } from '@/lib/services/document-parser';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const files = formData.getAll('files') as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 });
    }

    if (files.length > 10) {
      return NextResponse.json(
        { error: 'Maximum 10 files allowed per batch' },
        { status: 400 }
      );
    }

    const results = [];
    const errors = [];

    // Process each file
    for (const file of files) {
      try {
        // Validate file type
        const allowedTypes = [
          'application/pdf',
          'application/epub+zip',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'text/plain',
        ];

        if (!allowedTypes.includes(file.type)) {
          errors.push({
            filename: file.name,
            error: 'Unsupported file type',
          });
          continue;
        }

        // Validate file size (50MB max)
        if (file.size > 50 * 1024 * 1024) {
          errors.push({
            filename: file.name,
            error: 'File too large (max 50MB)',
          });
          continue;
        }

        // Save file
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const uploadsDir = join(process.cwd(), 'uploads');
        await mkdir(uploadsDir, { recursive: true });

        const filename = `${Date.now()}-${file.name}`;
        const filepath = join(uploadsDir, filename);
        await writeFile(filepath, buffer);

        // Parse document
        const { text, pageCount } = await parseDocument(filepath, file.type);

        // Determine file type enum
        let fileType: 'pdf' | 'epub' | 'docx' | 'txt' = 'pdf';
        if (file.type === 'application/epub+zip') fileType = 'epub';
        else if (
          file.type ===
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        )
          fileType = 'docx';
        else if (file.type === 'text/plain') fileType = 'txt';

        // Create document in database
        const [newDoc] = await db
          .insert(documents)
          .values({
            userId: session.user.id,
            title: file.name.replace(/\.[^/.]+$/, ''),
            filePath: `/uploads/${filename}`,
            fileType,
            fileSize: file.size,
            pageCount,
            textContent: text,
          })
          .returning();

        results.push({
          id: newDoc.id,
          filename: file.name,
          success: true,
        });
      } catch (error) {
        console.error(`Error processing ${file.name}:`, error);
        errors.push({
          filename: file.name,
          error: error instanceof Error ? error.message : 'Processing failed',
        });
      }
    }

    return NextResponse.json({
      success: true,
      imported: results.length,
      failed: errors.length,
      results,
      errors,
    });
  } catch (error) {
    console.error('Bulk upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process bulk upload' },
      { status: 500 }
    );
  }
}
