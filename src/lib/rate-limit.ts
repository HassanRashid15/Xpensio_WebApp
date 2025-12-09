// Simple in-memory rate limiter for auth endpoints

interface RateLimitEntry {
  count: number;
  firstAttempt: number;
  lastAttempt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

// Configuration
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5; // Max attempts per window
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes lockout

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetIn: number; // seconds
  message?: string;
}

export function checkRateLimit(identifier: string): RateLimitResult {
  const now = Date.now();
  const entry = rateLimitStore.get(identifier);

  // Clean up old entries periodically
  if (Math.random() < 0.1) {
    cleanupOldEntries();
  }

  if (!entry) {
    // First attempt
    rateLimitStore.set(identifier, {
      count: 1,
      firstAttempt: now,
      lastAttempt: now,
    });
    return {
      allowed: true,
      remaining: MAX_ATTEMPTS - 1,
      resetIn: Math.ceil(RATE_LIMIT_WINDOW / 1000),
    };
  }

  // Check if window has expired
  if (now - entry.firstAttempt > RATE_LIMIT_WINDOW) {
    // Reset the window
    rateLimitStore.set(identifier, {
      count: 1,
      firstAttempt: now,
      lastAttempt: now,
    });
    return {
      allowed: true,
      remaining: MAX_ATTEMPTS - 1,
      resetIn: Math.ceil(RATE_LIMIT_WINDOW / 1000),
    };
  }

  // Check if locked out
  if (entry.count >= MAX_ATTEMPTS) {
    const lockoutRemaining = LOCKOUT_DURATION - (now - entry.lastAttempt);
    if (lockoutRemaining > 0) {
      return {
        allowed: false,
        remaining: 0,
        resetIn: Math.ceil(lockoutRemaining / 1000),
        message: `Too many attempts. Please try again in ${Math.ceil(lockoutRemaining / 60000)} minutes.`,
      };
    } else {
      // Lockout expired, reset
      rateLimitStore.set(identifier, {
        count: 1,
        firstAttempt: now,
        lastAttempt: now,
      });
      return {
        allowed: true,
        remaining: MAX_ATTEMPTS - 1,
        resetIn: Math.ceil(RATE_LIMIT_WINDOW / 1000),
      };
    }
  }

  // Increment count
  entry.count++;
  entry.lastAttempt = now;
  rateLimitStore.set(identifier, entry);

  const remaining = Math.max(0, MAX_ATTEMPTS - entry.count);
  const resetIn = Math.ceil((RATE_LIMIT_WINDOW - (now - entry.firstAttempt)) / 1000);

  return {
    allowed: remaining >= 0,
    remaining,
    resetIn,
    message: remaining === 0 ? "Too many attempts. Account temporarily locked." : undefined,
  };
}

export function resetRateLimit(identifier: string): void {
  rateLimitStore.delete(identifier);
}

function cleanupOldEntries(): void {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now - entry.lastAttempt > RATE_LIMIT_WINDOW + LOCKOUT_DURATION) {
      rateLimitStore.delete(key);
    }
  }
}

// Get client IP from request
export function getClientIdentifier(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";
  return ip;
}

