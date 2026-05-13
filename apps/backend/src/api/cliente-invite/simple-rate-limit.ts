import type { NextFunction, Request, Response } from "express";

type Bucket = { count: number; windowStart: number };

const buckets = new Map<string, Bucket>();

/**
 * Fixed-window rate limiter keyed by IP (best-effort; resets bucket after windowMs idle).
 */
export function createSimpleRateLimiter(max: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip ?? "unknown";
    const now = Date.now();
    let b = buckets.get(key);
    if (!b || now - b.windowStart >= windowMs) {
      b = { count: 0, windowStart: now };
      buckets.set(key, b);
    }
    b.count += 1;
    if (b.count > max) {
      return res.status(429).json({ message: "Too many requests" });
    }
    next();
  };
}
