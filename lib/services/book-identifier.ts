import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export interface BookIdentification {
  title: string;
  author: string;
  isbn?: string;
  publisher?: string;
  publicationYear?: string;
  confidence: 'high' | 'medium' | 'low';
  description?: string;
}

/**
 * Identify a book from a photo using Claude's vision capabilities
 */
export async function identifyBookFromPhoto(
  imageData: string,
  mimeType: string
): Promise<BookIdentification> {
  const prompt = `You are a book identification expert. Analyze this image of a book cover and extract the following information:

1. Book Title (exact title as shown)
2. Author name(s)
3. ISBN (if visible on cover or back)
4. Publisher (if visible)
5. Publication year (if visible)
6. Brief description based on cover design and text

Return the information in JSON format:
{
  "title": "exact book title",
  "author": "author name(s)",
  "isbn": "ISBN if visible",
  "publisher": "publisher name if visible",
  "publicationYear": "year if visible",
  "confidence": "high|medium|low",
  "description": "brief description"
}

Base the confidence on:
- high: Clear, readable text, all key info visible
- medium: Some text visible but not all details clear
- low: Image unclear or only partial info visible

Respond with ONLY the JSON object, no additional text.`;

  const message = await anthropic.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: mimeType as any,
              data: imageData,
            },
          },
          {
            type: 'text',
            text: prompt,
          },
        ],
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude');
  }

  try {
    const bookInfo = JSON.parse(content.text);
    return bookInfo;
  } catch (error) {
    console.error('Failed to parse book identification JSON:', error);
    throw new Error('Failed to identify book from photo');
  }
}

/**
 * Fetch additional book data from Open Library API
 */
export async function fetchBookMetadata(isbn?: string, title?: string, author?: string) {
  try {
    let url: string;

    if (isbn) {
      url = `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`;
    } else if (title) {
      const searchQuery = author ? `${title} ${author}` : title;
      url = `https://openlibrary.org/search.json?q=${encodeURIComponent(searchQuery)}&limit=1`;
    } else {
      return null;
    }

    const response = await fetch(url);
    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    if (isbn && data[`ISBN:${isbn}`]) {
      const bookData = data[`ISBN:${isbn}`];
      return {
        title: bookData.title,
        authors: bookData.authors?.map((a: any) => a.name) || [],
        publishDate: bookData.publish_date,
        publisher: bookData.publishers?.map((p: any) => p.name).join(', '),
        pageCount: bookData.number_of_pages,
        subjects: bookData.subjects?.map((s: any) => s.name) || [],
        coverUrl: bookData.cover?.large || bookData.cover?.medium,
      };
    } else if (data.docs && data.docs.length > 0) {
      const book = data.docs[0];
      return {
        title: book.title,
        authors: book.author_name || [],
        publishDate: book.first_publish_year?.toString(),
        publisher: book.publisher?.[0],
        pageCount: book.number_of_pages_median,
        subjects: book.subject?.slice(0, 10) || [],
        coverUrl: book.cover_i
          ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
          : null,
      };
    }

    return null;
  } catch (error) {
    console.error('Open Library API error:', error);
    return null;
  }
}

/**
 * Get book text from Open Library or other sources
 * Note: Most books are not available in full text due to copyright
 */
export async function getBookText(isbn: string): Promise<string | null> {
  // For now, return null as most books are copyrighted
  // In a real implementation, you might integrate with:
  // - Project Gutenberg for public domain books
  // - Google Books API for limited previews
  // - Internet Archive for some full texts
  return null;
}
