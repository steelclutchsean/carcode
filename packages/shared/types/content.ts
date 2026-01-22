import { z } from 'zod';

// Content Types
export const ContentTypeSchema = z.enum([
  'BLOG_POST',
  'SOCIAL_POST',
  'VIDEO_SCRIPT',
  'EMAIL',
  'PODCAST',
  'INFOGRAPHIC',
  'CASE_STUDY',
]);

export const ContentStatusSchema = z.enum([
  'DRAFT',
  'IN_REVIEW',
  'CHANGES_REQUESTED',
  'APPROVED',
  'SCHEDULED',
  'PUBLISHED',
  'ARCHIVED',
  'REJECTED',
]);

export type ContentType = z.infer<typeof ContentTypeSchema>;
export type ContentStatus = z.infer<typeof ContentStatusSchema>;

// Create Content Schema
export const CreateContentSchema = z.object({
  teamId: z.string().cuid(),
  type: ContentTypeSchema,
  title: z.string().min(1).max(500),
  body: z.string().optional(),
  metadata: z.record(z.any()).optional(),
  seoData: z
    .object({
      metaTitle: z.string().max(60).optional(),
      metaDescription: z.string().max(160).optional(),
      keywords: z.array(z.string()).optional(),
      ogImage: z.string().url().optional(),
    })
    .optional(),
  scheduledAt: z.string().datetime().optional(),
});

export type CreateContentInput = z.infer<typeof CreateContentSchema>;

// Update Content Schema
export const UpdateContentSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  body: z.string().optional(),
  metadata: z.record(z.any()).optional(),
  seoData: z
    .object({
      metaTitle: z.string().max(60).optional(),
      metaDescription: z.string().max(160).optional(),
      keywords: z.array(z.string()).optional(),
      ogImage: z.string().url().optional(),
    })
    .optional(),
  status: ContentStatusSchema.optional(),
  scheduledAt: z.string().datetime().optional(),
});

export type UpdateContentInput = z.infer<typeof UpdateContentSchema>;

// Content Filter Schema
export const ContentFilterSchema = z.object({
  type: ContentTypeSchema.optional(),
  status: ContentStatusSchema.optional(),
  authorId: z.string().cuid().optional(),
  tags: z.array(z.string()).optional(),
  search: z.string().optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
});

export type ContentFilter = z.infer<typeof ContentFilterSchema>;

// Pagination Schema
export const PaginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
  sortBy: z.string().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type Pagination = z.infer<typeof PaginationSchema>;
