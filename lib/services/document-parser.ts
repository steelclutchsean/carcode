import pdf from 'pdf-parse';
import { EPub } from 'epub2';
import mammoth from 'mammoth';

export interface ParsedDocument {
  text: string;
  pageCount?: number;
}

export async function parsePDF(buffer: Buffer): Promise<ParsedDocument> {
  try {
    const data = await pdf(buffer);
    return {
      text: data.text,
      pageCount: data.numpages,
    };
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF');
  }
}

export async function parseEPUB(buffer: Buffer): Promise<ParsedDocument> {
  try {
    const epub = await EPub.createAsync(buffer);
    const chapters = await Promise.all(
      epub.flow.map(async (chapter) => {
        try {
          const content = await epub.getChapterAsync(chapter.id);
          // Strip HTML tags
          return content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        } catch {
          return '';
        }
      })
    );

    const text = chapters.filter(Boolean).join('\n\n');

    return {
      text,
      pageCount: epub.flow.length,
    };
  } catch (error) {
    console.error('EPUB parsing error:', error);
    throw new Error('Failed to parse EPUB');
  }
}

export async function parseDOCX(buffer: Buffer): Promise<ParsedDocument> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return {
      text: result.value,
    };
  } catch (error) {
    console.error('DOCX parsing error:', error);
    throw new Error('Failed to parse DOCX');
  }
}

export async function parseTXT(buffer: Buffer): Promise<ParsedDocument> {
  try {
    const text = buffer.toString('utf-8');
    return { text };
  } catch (error) {
    console.error('TXT parsing error:', error);
    throw new Error('Failed to parse TXT');
  }
}

export async function parseDocument(
  buffer: Buffer,
  fileType: string
): Promise<ParsedDocument> {
  switch (fileType) {
    case 'pdf':
      return parsePDF(buffer);
    case 'epub':
      return parseEPUB(buffer);
    case 'docx':
      return parseDOCX(buffer);
    case 'txt':
      return parseTXT(buffer);
    default:
      throw new Error(`Unsupported file type: ${fileType}`);
  }
}
