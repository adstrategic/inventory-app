import test from "node:test";
import assert from "node:assert/strict";

import { isDispatchOrderAutoPdfName } from "./documents.service.js";

test("recognises the system-generated dispatch order PDFs", () => {
  assert.equal(isDispatchOrderAutoPdfName("dispatch-order-123.pdf"), true);
  assert.equal(isDispatchOrderAutoPdfName("dispatch-order-123-client.pdf"), true);
});

test("treats anything else as a user upload", () => {
  assert.equal(isDispatchOrderAutoPdfName("IMG_2041.jpg"), false);
  assert.equal(isDispatchOrderAutoPdfName("signed-dispatch-order-123.pdf"), false);
  assert.equal(isDispatchOrderAutoPdfName("dispatch-order-123-signed.pdf"), false);
  assert.equal(isDispatchOrderAutoPdfName(null), false);
});
