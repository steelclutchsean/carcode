import { NextRequest, NextResponse } from 'next/server';
import { randomBytes, createHmac } from 'crypto';

const CSRF_SECRET = process.env.CSRF_SECRET || 'default-csrf-secret-change-in-production';
const CSRF_TOKEN_LENGTH = 32;

/**
 * Generate a CSRF token
 */
export function generateCsrfToken(): string {
  const token = randomBytes(CSRF_TOKEN_LENGTH).toString('hex');
  const timestamp = Date.now().toString();
  const signature = createHmac('sha256', CSRF_SECRET)
    .update(`${token}:${timestamp}`)
    .digest('hex');

  return `${token}:${timestamp}:${signature}`;
}

/**
 * Validate a CSRF token
 */
export function validateCsrfToken(token: string, maxAge: number = 3600000): boolean {
  try {
    const [tokenPart, timestamp, signature] = token.split(':');

    if (!tokenPart || !timestamp || !signature) {
      return false;
    }

    // Check token age
    const tokenAge = Date.now() - parseInt(timestamp, 10);
    if (tokenAge > maxAge) {
      return false;
    }

    // Verify signature
    const expectedSignature = createHmac('sha256', CSRF_SECRET)
      .update(`${tokenPart}:${timestamp}`)
      .digest('hex');

    return signature === expectedSignature;
  } catch (error) {
    return false;
  }
}

/**
 * CSRF protection middleware for API routes
 */
export function csrfProtection(request: NextRequest): NextResponse | null {
  // Only check POST, PUT, PATCH, DELETE requests
  const method = request.method;
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return null;
  }

  // Get CSRF token from header
  const csrfToken = request.headers.get('x-csrf-token');

  if (!csrfToken || !validateCsrfToken(csrfToken)) {
    return NextResponse.json(
      {
        error: 'Invalid CSRF token',
        message: 'CSRF token validation failed. Please refresh the page and try again.',
      },
      { status: 403 }
    );
  }

  return null; // Token valid, allow request
}

/**
 * Get CSRF token from cookie or generate new one
 */
export function getCsrfToken(request: NextRequest): string {
  const existingToken = request.cookies.get('csrf-token')?.value;

  if (existingToken && validateCsrfToken(existingToken)) {
    return existingToken;
  }

  return generateCsrfToken();
}
