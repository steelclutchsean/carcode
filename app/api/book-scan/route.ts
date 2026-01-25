import { auth } from '@/auth';
import { NextRequest, NextResponse } from 'next/server';
import { identifyBookFromPhoto, fetchBookMetadata } from '@/lib/services/book-identifier';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('photo') as File;

    if (!file) {
      return NextResponse.json({ error: 'No photo provided' }, { status: 400 });
    }

    // Validate file type (image only)
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload a JPEG, PNG, or WebP image.' },
        { status: 400 }
      );
    }

    // Validate file size (10MB for images)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image too large (max 10MB)' }, { status: 400 });
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString('base64');

    // Identify book from photo using Claude Vision
    console.log('Identifying book from photo...');
    const bookInfo = await identifyBookFromPhoto(base64, file.type);

    // Fetch additional metadata from Open Library
    console.log('Fetching additional book metadata...');
    const metadata = await fetchBookMetadata(bookInfo.isbn, bookInfo.title, bookInfo.author);

    // Combine results
    const result = {
      ...bookInfo,
      metadata: metadata || undefined,
      source: 'photo-scan',
    };

    return NextResponse.json({
      success: true,
      book: result,
    });
  } catch (error) {
    console.error('Book scan error:', error);
    return NextResponse.json(
      {
        error: 'Failed to identify book',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
