import { z } from 'zod';

/**
 * Environment variables schema
 */
const envSchema = z.object({
  // Database
  DATABASE_URL: z.string().url('Invalid database URL'),

  // Authentication
  AUTH_SECRET: z.string().min(32, 'AUTH_SECRET must be at least 32 characters'),
  GOOGLE_CLIENT_ID: z.string().min(1, 'GOOGLE_CLIENT_ID is required'),
  GOOGLE_CLIENT_SECRET: z.string().min(1, 'GOOGLE_CLIENT_SECRET is required'),

  // Anthropic API
  ANTHROPIC_API_KEY: z.string().startsWith('sk-ant-', 'Invalid Anthropic API key format'),

  // App Configuration
  NEXTAUTH_URL: z.string().url('Invalid NEXTAUTH_URL').optional(),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // Security
  CSRF_SECRET: z.string().min(32, 'CSRF_SECRET must be at least 32 characters').optional(),

  // Optional API keys
  OPENAI_API_KEY: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

let validatedEnv: Env | null = null;

/**
 * Validate and return environment variables
 */
export function getEnv(): Env {
  if (validatedEnv) {
    return validatedEnv;
  }

  try {
    validatedEnv = envSchema.parse(process.env);
    return validatedEnv;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.errors
        .map((err) => `  - ${err.path.join('.')}: ${err.message}`)
        .join('\n');

      console.error('❌ Environment variable validation failed:\n' + errorMessages);
      throw new Error('Invalid environment variables. Check your .env file.');
    }
    throw error;
  }
}

/**
 * Validate environment variables on startup
 */
export function validateEnvOnStartup(): void {
  console.log('🔍 Validating environment variables...');

  try {
    getEnv();
    console.log('✅ Environment variables validated successfully');
  } catch (error) {
    console.error('❌ Environment validation failed');
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
}

/**
 * Check if running in development mode
 */
export function isDevelopment(): boolean {
  return process.env.NODE_ENV === 'development';
}

/**
 * Check if running in production mode
 */
export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

/**
 * Get API key with validation
 */
export function getApiKey(service: 'anthropic' | 'openai'): string {
  const env = getEnv();

  switch (service) {
    case 'anthropic':
      return env.ANTHROPIC_API_KEY;
    case 'openai':
      if (!env.OPENAI_API_KEY) {
        throw new Error('OPENAI_API_KEY not configured');
      }
      return env.OPENAI_API_KEY;
    default:
      throw new Error(`Unknown service: ${service}`);
  }
}
