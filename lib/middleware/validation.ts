import { z } from 'zod';
import DOMPurify from 'isomorphic-dompurify';

/**
 * Sanitizes HTML content to prevent XSS attacks
 */
export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  });
}

/**
 * Sanitizes user input by removing potentially harmful characters
 */
export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove HTML brackets
    .slice(0, 1000); // Limit length
}

/**
 * Validates and sanitizes document title
 */
export const documentTitleSchema = z
  .string()
  .min(1, 'Title is required')
  .max(200, 'Title must be less than 200 characters')
  .transform(sanitizeInput);

/**
 * Validates content type
 */
export const contentTypeSchema = z.enum(['summary', 'insights', 'takeaways', 'quiz', 'bookclub']);

/**
 * Validates file type
 */
export const fileTypeSchema = z.enum(['pdf', 'epub', 'docx', 'txt']);

/**
 * Validates user preferences
 */
export const userPreferencesSchema = z.object({
  defaultContentTypes: z.array(contentTypeSchema).optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
  emailNotifications: z.boolean().optional(),
  autoGenerateContent: z.boolean().optional(),
});

/**
 * Validates upload file
 */
export const uploadFileSchema = z.object({
  name: z.string().min(1).max(255),
  size: z.number().min(1).max(50 * 1024 * 1024), // 50MB max
  type: z.string().refine(
    (type) =>
      [
        'application/pdf',
        'application/epub+zip',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'image/jpeg',
        'image/png',
      ].includes(type),
    'Invalid file type'
  ),
});

/**
 * Validates pagination parameters
 */
export const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

/**
 * Validates search query
 */
export const searchQuerySchema = z
  .string()
  .max(200, 'Search query too long')
  .transform(sanitizeInput);

/**
 * Validates UUID
 */
export const uuidSchema = z.string().uuid('Invalid ID format');

/**
 * Rate limit configuration per endpoint
 */
export const rateLimitConfig = {
  upload: { requests: 10, window: 60 * 60 * 1000 }, // 10 uploads per hour
  generate: { requests: 50, window: 60 * 60 * 1000 }, // 50 generations per hour
  api: { requests: 100, window: 60 * 1000 }, // 100 requests per minute
  auth: { requests: 5, window: 15 * 60 * 1000 }, // 5 auth attempts per 15 minutes
};

/**
 * Validates request body against schema
 */
export async function validateRequest<T>(
  data: unknown,
  schema: z.ZodSchema<T>
): Promise<{ success: true; data: T } | { success: false; error: string }> {
  try {
    const validated = await schema.parseAsync(data);
    return { success: true, data: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', '),
      };
    }
    return { success: false, error: 'Validation failed' };
  }
}
