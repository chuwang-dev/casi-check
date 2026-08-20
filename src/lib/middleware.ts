import { NextRequest, NextResponse } from 'next/server';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = {
  '/api/checkout': 10, // Prevent checkout spam
  '/api/search': 30, // Allow more search requests
  '/api/products': 20,
  '/api/payments/callback': 100, // Webhook might have bursts
  '/api/orders': 15,
};

function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  return 'unknown';
}

function cleanupExpiredEntries() {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetTime < now) {
      rateLimitStore.delete(key);
    }
  }
}

export function rateLimitMiddleware(pathname: string, maxRequests?: number) {
  return (request: NextRequest) => {
    const clientIp = getClientIp(request);
    const key = `${clientIp}:${pathname}`;
    const limit = maxRequests || RATE_LIMIT_MAX_REQUESTS[pathname as keyof typeof RATE_LIMIT_MAX_REQUESTS] || 30;

    cleanupExpiredEntries();

    const now = Date.now();
    const entry = rateLimitStore.get(key);

    if (!entry) {
      // First request from this client
      rateLimitStore.set(key, {
        count: 1,
        resetTime: now + RATE_LIMIT_WINDOW,
      });
      return null; // Request allowed
    }

    if (entry.resetTime < now) {
      // Window expired, reset counter
      rateLimitStore.set(key, {
        count: 1,
        resetTime: now + RATE_LIMIT_WINDOW,
      });
      return null; // Request allowed
    }

    // Within window
    if (entry.count >= limit) {
      // Rate limit exceeded
      return new NextResponse(
        JSON.stringify({
          success: false,
          error: 'Too many requests. Please try again later.',
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': Math.ceil((entry.resetTime - now) / 1000).toString(),
          },
        }
      );
    }

    // Increment counter
    entry.count += 1;
    return null; // Request allowed
  };
}

export function getSecurityHeaders() {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(), microphone=(), camera=(), payment=()',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  };
}

export function corsMiddleware(request: NextRequest, allowedOrigins: string[]) {
  const origin = request.headers.get('origin');

  if (!origin || !allowedOrigins.includes(origin)) {
    return new NextResponse(
      JSON.stringify({
        success: false,
        error: 'CORS policy violation',
      }),
      {
        status: 403,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }

  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    },
  });
}
