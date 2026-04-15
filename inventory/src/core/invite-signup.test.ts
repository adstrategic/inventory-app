import assert from "node:assert/strict";
import test from "node:test";

import {
  FixedWindowRateLimiter,
  INVITE_SIGNUP_HEADER,
  getInviteIdFromHeaders,
  isInvitationPendingAndUnexpired,
  shouldGuardSignUpPath,
} from "./invite-signup.js";

test("shouldGuardSignUpPath only matches sign-up email endpoint", () => {
  assert.equal(shouldGuardSignUpPath("/sign-up/email"), true);
  assert.equal(shouldGuardSignUpPath("/sign-up/social"), false);
  assert.equal(shouldGuardSignUpPath("/sign-in/email"), false);
});

test("getInviteIdFromHeaders returns trimmed invite id", () => {
  const headers = new Headers([[INVITE_SIGNUP_HEADER, "  invite-123  "]]);
  assert.equal(getInviteIdFromHeaders(headers), "invite-123");
});

test("getInviteIdFromHeaders returns null for missing or empty value", () => {
  const missing = new Headers();
  const empty = new Headers([[INVITE_SIGNUP_HEADER, "  "]]);
  assert.equal(getInviteIdFromHeaders(missing), null);
  assert.equal(getInviteIdFromHeaders(empty), null);
});

test("isInvitationPendingAndUnexpired validates status and expiration", () => {
  const now = new Date("2026-03-31T12:00:00.000Z");

  assert.equal(
    isInvitationPendingAndUnexpired({
      expiresAt: new Date("2026-03-31T12:30:00.000Z"),
      status: "pending",
    }, now),
    true,
  );

  assert.equal(
    isInvitationPendingAndUnexpired({
      expiresAt: new Date("2026-03-31T11:59:59.000Z"),
      status: "pending",
    }, now),
    false,
  );

  assert.equal(
    isInvitationPendingAndUnexpired({
      expiresAt: new Date("2026-03-31T12:30:00.000Z"),
      status: "accepted",
    }, now),
    false,
  );
});

test("FixedWindowRateLimiter allows until max and then blocks", () => {
  const limiter = new FixedWindowRateLimiter({
    limit: 2,
    windowMs: 60_000,
  });
  const now = 1_000_000;

  const first = limiter.consume("key-1", now);
  const second = limiter.consume("key-1", now + 1);
  const third = limiter.consume("key-1", now + 2);

  assert.equal(first.allowed, true);
  assert.equal(second.allowed, true);
  assert.equal(third.allowed, false);
  assert.equal(typeof third.retryAfterSeconds, "number");
  assert.equal((third.retryAfterSeconds ?? 0) > 0, true);
});
