import { Request, Response, NextFunction } from 'express';

export interface RateLimiterOptions {
  /** Time window in milliseconds */
  windowMs: number;
  /** Max number of connections during windowMs before sending a 429 response */
  max: number;
  /** Error message sent to user when max is exceeded */
  message?: string;
  /** Custom key generator. Default uses IP address */
  keyGenerator?: (req: Request) => string;
}

interface CacheStore {
  [key: string]: { count: number; resetTime: number };
}

/**
 * Creates a rate limiting middleware for Express applications.
 */
export function rateLimit(options: Partial<RateLimiterOptions> = {}) {
  const windowMs = options.windowMs || 60 * 1000; // default 1 minute
  const max = options.max || 100; // default 100 requests per window
  const message = options.message || 'Too many requests, please try again later.';
  
  const keyGenerator = options.keyGenerator || ((req: Request) => req.ip || req.socket.remoteAddress || 'unknown');
  
  // In-memory cache store
  const store: CacheStore = {};

  return (req: Request, res: Response, next: NextFunction) => {
    const key = keyGenerator(req);
    const now = Date.now();

    // Check if the record exists
    if (!store[key]) {
      store[key] = { count: 1, resetTime: now + windowMs };
      return next();
    }

    const record = store[key];

    // If the time window has expired, reset it
    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + windowMs;
      return next();
    }

    // Increment count
    record.count++;

    // Check if max limit reached
    if (record.count > max) {
      res.status(429).json({ error: message, retryAfter: Math.ceil((record.resetTime - now) / 1000) });
      return;
    }

    next();
  };
}

export default rateLimit;
