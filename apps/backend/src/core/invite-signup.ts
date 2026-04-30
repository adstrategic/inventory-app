export const INVITE_SIGNUP_HEADER = "x-invitation-id";

type InvitationState = {
  expiresAt: Date;
  status: string;
};

type FixedWindowRateLimiterOptions = {
  limit: number;
  windowMs: number;
};

type Bucket = {
  count: number;
  windowStartMs: number;
};

type FixedWindowDecision = {
  allowed: boolean;
  retryAfterSeconds: null | number;
};

export class FixedWindowRateLimiter {
  private readonly buckets = new Map<string, Bucket>();
  private readonly limit: number;
  private readonly windowMs: number;

  constructor(options: FixedWindowRateLimiterOptions) {
    this.limit = options.limit;
    this.windowMs = options.windowMs;
  }

  consume(key: string, nowMs: number = Date.now()): FixedWindowDecision {
    const existing = this.buckets.get(key);
    const windowStartMs = existing?.windowStartMs ?? nowMs;
    const elapsed = nowMs - windowStartMs;
    const inCurrentWindow = existing != null && elapsed < this.windowMs;

    const bucket: Bucket = inCurrentWindow
      ? { count: existing.count + 1, windowStartMs }
      : { count: 1, windowStartMs: nowMs };

    this.buckets.set(key, bucket);

    if (bucket.count <= this.limit) {
      return { allowed: true, retryAfterSeconds: null };
    }

    const retryAfterMs = Math.max(this.windowMs - (nowMs - bucket.windowStartMs), 0);
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }
}

export function shouldGuardSignUpPath(path: string): boolean {
  return path === "/sign-up/email";
}

export function getInviteIdFromHeaders(headers?: Headers): null | string {
  if (!headers) return null;
  const value = headers.get(INVITE_SIGNUP_HEADER)?.trim();
  return value ? value : null;
}

export function isInvitationPendingAndUnexpired(
  invitation: InvitationState,
  now: Date = new Date(),
): boolean {
  return (
    invitation.status.toLowerCase() === "pending" &&
    invitation.expiresAt.getTime() > now.getTime()
  );
}
