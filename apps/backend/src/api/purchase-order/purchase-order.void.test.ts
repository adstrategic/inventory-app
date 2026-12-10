import test from "node:test";
import assert from "node:assert/strict";

import { getVoidBlockerMessage } from "./purchase-order.void.js";
import { voidPurchaseOrderSchema } from "./purchase-order.validator.js";
import {
  buildPurchaseOrderVoidedEmailHtml,
  sendPurchaseOrderVoidedEmailBatch,
} from "../../utils/email.service.js";

const nothing = {
  packageListCount: 0,
  payableInvoiceNumbers: [],
  secondaryOrderNumbers: [],
};

test("an order with nothing attached can be voided", () => {
  assert.equal(getVoidBlockerMessage(nothing), null);
});

test("every dependency blocks voiding and is named", () => {
  const message = getVoidBlockerMessage({
    packageListCount: 2,
    payableInvoiceNumbers: [8],
    secondaryOrderNumbers: [11, 12],
  });

  assert.match(message!, /2 registered package list/);
  assert.match(message!, /payable invoice\(s\) #8/);
  assert.match(message!, /#11, #12/);
});

test("voiding without email needs no recipients or message", () => {
  assert.equal(
    voidPurchaseOrderSchema.safeParse({ sendEmail: false }).success,
    true,
  );
});

test("voiding with email requires recipients and a non-blank message", () => {
  const parse = (body: object) =>
    voidPurchaseOrderSchema.safeParse({ sendEmail: true, ...body }).success;

  assert.equal(parse({ message: "Hello" }), false);
  assert.equal(parse({ emails: ["a@example.com"] }), false);
  assert.equal(parse({ emails: ["a@example.com"], message: "   " }), false);
  assert.equal(parse({ emails: ["a@example.com"], message: "Hello" }), true);
});

test("the written message is escaped and keeps its line breaks", () => {
  const html = buildPurchaseOrderVoidedEmailHtml(
    57,
    "Hello <b>,\r\n\r\nLine one\nLine two",
  );

  assert.match(html, /<p>Hello &lt;b&gt;,<\/p>/);
  assert.match(html, /<p>Line one<br \/>Line two<\/p>/);
});

test("a Resend error response counts as a failure, not as delivered", async (t) => {
  process.env.RESEND_API_KEY = "re_test_key";
  process.env.RESEND_FROM_EMAIL = "from@example.com";
  process.env.NODE_ENV = "development";
  const sent: Array<{ to: string; subject: string; text: string }> = [];

  t.mock.method(globalThis, "fetch", async (_url: unknown, init: any) => {
    const body = JSON.parse(init.body);
    sent.push(body);
    const fail = (status: number, name: string) =>
      new Response(JSON.stringify({ name, message: name, statusCode: status }), {
        status,
      });
    if (body.to === "bad@example.com") return fail(422, "validation_error");
    if (body.to === "busy@example.com") return fail(429, "rate_limit_exceeded");
    return new Response(JSON.stringify({ id: "1" }), { status: 200 });
  });

  const result = await sendPurchaseOrderVoidedEmailBatch(
    ["ok@example.com", "bad@example.com", "busy@example.com"],
    57,
    "My own words",
    Buffer.from("pdf"),
  );

  assert.deepEqual(result.success, ["ok@example.com"]);
  assert.deepEqual(
    result.permanentFailures.map((f) => f.email),
    ["bad@example.com"],
  );
  assert.deepEqual(
    result.transientFailures.map((f) => f.email),
    ["busy@example.com"],
  );
  assert.equal(sent[0]!.subject, "CIMA Purchase Order Voided - #57");
  assert.equal(sent[0]!.text, "My own words");
});
