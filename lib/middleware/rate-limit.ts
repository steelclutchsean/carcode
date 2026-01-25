import { NextRequest, NextResponse } from 'next/server';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

// In-memory store (in production, use Redis or similar)
const store: RateLimitStore = {};

export interface RateLimitConfig {
  requests: number; // Number of requests allowed
  window: number; // Time window in milliseconds
}

/**
 * Clean up expired entries from store
 */
function cleanupStore() {
  const now = Date.now();
  Object.keys(store).forEach((key) => {
    if (store[key].resetTime < now) {
      delete store[key];
    }
  });
}

// Clean up every 5 minutes
setInterval(cleanupStore, 5 * 60 * 1000);

/**
 * Rate limiting middleware
 */
export function rateLimit(config: RateLimitConfig) {
  return async function rateLimitMiddleware(
    request: NextRequest,
    identifier?: string
  ): Promise<NextResponse | null> {
    // Get identifier (IP address or user ID)
    const key =
      identifier ||
      request.headers.get('x-forwarded-for') ||
      request.headers.get('x-real-ip') ||
      'unknown';

    const rateLimitKey = `${key}:${request.nextUrl.pathname}`;
    const now = Date.now();

    // Get or initialize rate limit data
    if (!store[rateLimitKey] || store[rateLimitKey].resetTime < now) {
      store[rateLimitKey] = {
        count: 1,
        resetTime: now + config.window,
      };
      return null; // Allow request
    }

    // Increment counter
    store[rateLimitKey].count++;

    // Check if limit exceeded
    if (store[rateLimitKey].count > config.requests) {
      const resetIn = Math.ceil((store[rateLimitKey].resetTime - now) / 1000);

      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          message: `Too many requests. Please try again in ${resetIn} seconds.`,
          retryAfter: resetIn,
        },
        {
          status: 429,
          headers: {
            'Retry-After': resetIn.toString(),
            'X-RateLimit-Limit': config.requests.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': store[rateLimitKey].resetTime.toString(),
          },
        }
      );
    }

    // Add rate limit headers
    const remaining = config.requests - store[rateLimitKey].count;
    return null; // Request allowed, but could add headers in actual implementation
  };
}

/**
 * Get rate limit status for a key
 */
export function getRateLimitStatus(identifier: string, pathname: string) {
  const rateLimitKey = `${identifier}:${pathname}`;
  const data = store[rateLimitKey];

  if (!data || data.resetTime < Date.now()) {
    return {
      limit: 0,
      remaining: 0,
      reset: 0,
    };
  }

  return {
    limit: data.count,
    remaining: Math.max(0, data.count),
    reset: data.resetTime,
  };
}

/**
 * Clear rate limit for a specific key
 */
export function clearRateLimit(identifier: string, pathname?: string) {
  if (pathname) {
    const rateLimitKey = `${identifier}:${pathname}`;
    delete store[rateLimitKey];
  } else {
    // Clear all entries for this identifier
    Object.keys(store).forEach((key) => {
      if (key.startsWith(`${identifier}:`)) {
        delete store[key];
      }
    });
  }
}
