import test from "node:test";
import assert from "node:assert/strict";

import {
  buildDispatchWarehouseRecipients,
  filterPendingEmails,
  normalizeDispatchRecipientEmails,
} from "./outbox-worker.helpers.js";

test("normalizeDispatchRecipientEmails filters invalid and deduplicates", () => {
  const result = normalizeDispatchRecipientEmails([
    "warehouse@example.com",
    "",
    null,
    undefined,
    "N/A",
    "warehouse@example.com",
    "manager@example.com",
  ]);

  assert.deepEqual(result, ["warehouse@example.com", "manager@example.com"]);
});

test("filterPendingEmails excludes already sent and permanent failures", () => {
  const result = filterPendingEmails(
    ["one@example.com", "two@example.com", "three@example.com"],
    {
      sent: ["one@example.com"],
      permanentFailed: [{ email: "two@example.com", error: "Mailbox not found" }],
    },
  );

  assert.deepEqual(result, ["three@example.com"]);
});

test("buildDispatchWarehouseRecipients adds sales and admin copies without duplicates", () => {
  const result = buildDispatchWarehouseRecipients([
    "manager@example.com",
    null,
    "admin@cimaproduceinc.com",
  ]);

  assert.deepEqual(result, [
    "manager@example.com",
    "admin@cimaproduceinc.com",
    "sales@cimaproduceinc.com",
  ]);
});

test("buildDispatchWarehouseRecipients still copies sales and admin when there are no managers", () => {
  assert.deepEqual(buildDispatchWarehouseRecipients([]), [
    "sales@cimaproduceinc.com",
    "admin@cimaproduceinc.com",
  ]);
});

test("buildDispatchWarehouseRecipients leaves out sales and admin when emitted without email", () => {
  assert.deepEqual(
    buildDispatchWarehouseRecipients(["manager@example.com"], {
      includeInternalCopies: false,
    }),
    ["manager@example.com"],
  );
});

test("buildDispatchWarehouseRecipients leaves out the internal copies locally (NODE_ENV=development)", () => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = "development";
  try {
    assert.deepEqual(
      buildDispatchWarehouseRecipients(["manager@example.com"]),
      ["manager@example.com"],
    );
  } finally {
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  }
});
