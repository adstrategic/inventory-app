import test from "node:test";
import assert from "node:assert/strict";

import {
  sendDispatchOrderEmailBatch,
  sendDispatchOrderIssuedClientEmailBatch,
  sendInvoiceDueTodayEmailBatch,
  sendInvoiceEmailBatch,
  sendPurchaseOrderEmailBatch,
  type BatchEmailResult,
} from "./email.service.js";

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

const dispatchSummary = {
  clientName: "Client",
  issueDate: "12/09/2026",
  cityInfo: "Miami, Florida, USA",
  pickUpAddress: "123 Dock St",
  vendorName: "Jane",
  totalQuantity: 1,
  totalWeightKg: 1,
  items: [{ product: "Avocado", lot: "L-1", quantity: 1, totalWeightKg: 1 }],
};
const pdf = Buffer.from("pdf");

const otherBatchSenders: Array<[string, (to: string[]) => Promise<BatchEmailResult>]> = [
  ["invoice", (to) => sendInvoiceEmailBatch(to, 1, "Client", pdf)],
  ["invoice due today", (to) => sendInvoiceDueTodayEmailBatch(to, 1, "Client", pdf)],
  ["dispatch order (warehouse)", (to) => sendDispatchOrderEmailBatch(to, 1, "CIMA", pdf, dispatchSummary)],
  ["dispatch order (client)", (to) => sendDispatchOrderIssuedClientEmailBatch(to, 1, "CIMA", "Client", pdf)],
];

for (const [name, send] of otherBatchSenders) {
  test(`${name}: a Resend error response counts as a failure, not as delivered`, async (t) => {
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.RESEND_FROM_EMAIL = "from@example.com";
    process.env.NODE_ENV = "development";

    t.mock.method(globalThis, "fetch", async (_url: unknown, init: any) => {
      const body = JSON.parse(init.body);
      const fail = (status: number, errName: string) =>
        new Response(JSON.stringify({ name: errName, message: errName, statusCode: status }), { status });
      if (body.to === "bad@example.com") return fail(422, "validation_error");
      if (body.to === "busy@example.com") return fail(429, "rate_limit_exceeded");
      return new Response(JSON.stringify({ id: "1" }), { status: 200 });
    });

    const result = await send(["ok@example.com", "bad@example.com", "busy@example.com"]);

    assert.deepEqual(result.success, ["ok@example.com"]);
    assert.deepEqual(result.permanentFailures.map((f) => f.email), ["bad@example.com"]);
    assert.deepEqual(result.transientFailures.map((f) => f.email), ["busy@example.com"]);
  });
}
