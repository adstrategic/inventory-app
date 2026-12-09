import test from "node:test";
import assert from "node:assert/strict";

import { sendPurchaseOrderEmailBatch } from "./email.service.js";

test("a Resend error response counts as a failure, not as delivered", async (t) => {
  process.env.RESEND_API_KEY = "re_test_key";
  process.env.RESEND_FROM_EMAIL = "from@example.com";
  process.env.NODE_ENV = "development";

  t.mock.method(globalThis, "fetch", async (_url: unknown, init: any) => {
    const body = JSON.parse(init.body);
    const fail = (status: number, name: string) =>
      new Response(JSON.stringify({ name, message: name, statusCode: status }), {
        status,
      });
    if (body.to === "bad@example.com") return fail(422, "validation_error");
    if (body.to === "busy@example.com") return fail(429, "rate_limit_exceeded");
    return new Response(JSON.stringify({ id: "1" }), { status: 200 });
  });

  const result = await sendPurchaseOrderEmailBatch(
    ["ok@example.com", "bad@example.com", "busy@example.com"],
    57,
    "CIMA",
    Buffer.from("pdf"),
  );

  assert.deepEqual(result, {
    success: ["ok@example.com"],
    permanentFailures: [
      { email: "bad@example.com", error: "validation_error" },
    ],
    transientFailures: [
      { email: "busy@example.com", error: "rate_limit_exceeded" },
    ],
  });
});

test("a request that never gets a response is retried, not dropped", async (t) => {
  process.env.RESEND_API_KEY = "re_test_key";
  process.env.RESEND_FROM_EMAIL = "from@example.com";
  process.env.NODE_ENV = "development";

  t.mock.method(globalThis, "fetch", async () => {
    throw new TypeError("fetch failed");
  });

  const result = await sendPurchaseOrderEmailBatch(
    ["ok@example.com"],
    57,
    "CIMA",
    Buffer.from("pdf"),
  );

  assert.deepEqual(result.success, []);
  assert.deepEqual(result.permanentFailures, []);
  assert.deepEqual(
    result.transientFailures.map((f) => f.email),
    ["ok@example.com"],
  );
});
