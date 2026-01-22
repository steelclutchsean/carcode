import { z } from 'zod';

export const AITypeSchema = z.enum([
  'CONTENT_GENERATION',
  'SEO_OPTIMIZATION',
  'HEADLINE_GENERATION',
  'CONTENT_REPURPOSE',
  'TONE_ADJUSTMENT',
]);

export type AIType = z.infer<typeof AITypeSchema>;

export const AIModelSchema = z.enum(['gpt-4-turbo', 'gpt-4', 'gpt-3.5-turbo', 'claude-3-opus', 'claude-3-sonnet']);

export type AIModel = z.infer<typeof AIModelSchema>;

// Content Generation Schema
export const GenerateContentSchema = z.object({
  type: AITypeSchema,
  model: AIModelSchema.default('gpt-4-turbo'),
  input: z.object({
    topic: z.string().optional(),
    keywords: z.array(z.string()).optional(),
    tone: z.enum(['professional', 'casual', 'friendly', 'formal', 'humorous']).optional(),
    length: z.enum(['short', 'medium', 'long']).optional(),
    targetAudience: z.string().optional(),
    existingContent: z.string().optional(),
  }),
  contentId: z.string().cuid().optional(),
});

export type GenerateContentInput = z.infer<typeof GenerateContentSchema>;

// SEO Optimization Schema
export const OptimizeSEOSchema = z.object({
  contentId: z.string().cuid(),
  targetKeywords: z.array(z.string()),
  model: AIModelSchema.default('gpt-4-turbo'),
});

export type OptimizeSEOInput = z.infer<typeof OptimizeSEOSchema>;

// Headline Generation Schema
export const GenerateHeadlineSchema = z.object({
  topic: z.string(),
  contentType: z.string(),
  count: z.number().int().min(1).max(20).default(5),
  model: AIModelSchema.default('gpt-4-turbo'),
});

export type GenerateHeadlineInput = z.infer<typeof GenerateHeadlineSchema>;

// Content Repurpose Schema
export const RepurposeContentSchema = z.object({
  contentId: z.string().cuid(),
  targetFormat: z.enum(['SOCIAL_POST', 'EMAIL', 'VIDEO_SCRIPT', 'INFOGRAPHIC']),
  targetPlatform: z.string().optional(),
  model: AIModelSchema.default('gpt-4-turbo'),
});

export type RepurposeContentInput = z.infer<typeof RepurposeContentSchema>;

// AI Response Schema
export const AIResponseSchema = z.object({
  id: z.string(),
  type: AITypeSchema,
  model: z.string(),
  result: z.string(),
  tokensUsed: z.number().int(),
  cost: z.number(),
  metadata: z.record(z.any()).optional(),
});

export type AIResponse = z.infer<typeof AIResponseSchema>;
