import test from "node:test";
import assert from "node:assert/strict";

import { internalCopyBcc } from "./email.service.js";
import { resendDocumentBodySchema } from "./resend-document.validator.js";
import {
  outboxEmailDisabled,
  outboxEmailPayload,
} from "./outbox-email-payload.js";
import {
  issuePurchaseOrderSchema,
  reissuePurchaseOrderSchema,
} from "../api/purchase-order/purchase-order.validator.js";
import { crearFacturaSchema } from "../api/factura/factura.validator.js";

/** Runs `fn` with internal copies enabled (any NODE_ENV but development). */
function withInternalCopies(fn: () => void) {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  try {
    fn();
  } finally {
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  }
}

test("internalCopyBcc copies sales and admin by default (issue)", () => {
  withInternalCopies(() => {
    assert.deepEqual(internalCopyBcc(0), {
      bcc: ["sales@cimaproduceinc.com", "admin@cimaproduceinc.com"],
    });
  });
});

test("internalCopyBcc copies only the picked mailboxes (resend)", () => {
  withInternalCopies(() => {
    assert.deepEqual(internalCopyBcc(0, ["sales"]), {
      bcc: ["sales@cimaproduceinc.com"],
    });
    assert.deepEqual(internalCopyBcc(0, ["admin", "admin"]), {
      bcc: ["admin@cimaproduceinc.com"],
    });
    assert.deepEqual(internalCopyBcc(0, []), {});
  });
});

test("internalCopyBcc only copies on the first recipient's email", () => {
  withInternalCopies(() => {
    assert.deepEqual(internalCopyBcc(1, ["sales", "admin"]), {});
  });
});

test("internalCopyBcc sends no copy locally (NODE_ENV=development)", () => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = "development";
  try {
    assert.deepEqual(internalCopyBcc(0, ["sales"]), {});
  } finally {
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  }
});

test("resend body defaults to no internal copies and rejects unknown ones", () => {
  assert.deepEqual(
    resendDocumentBodySchema.parse({ emails: ["client@example.com"] }),
    { emails: ["client@example.com"], internalCopies: [] },
  );
  assert.deepEqual(
    resendDocumentBodySchema.parse({
      emails: ["client@example.com"],
      internalCopies: ["sales", "admin"],
    }).internalCopies,
    ["sales", "admin"],
  );
  assert.equal(
    resendDocumentBodySchema.safeParse({
      emails: ["client@example.com"],
      internalCopies: ["someone@example.com"],
    }).success,
    false,
  );
});

test("outboxEmailPayload stores sendEmail only when the email is skipped", () => {
  assert.deepEqual(outboxEmailPayload(undefined), {});
  assert.deepEqual(outboxEmailPayload(["a@example.com"]), {
    emails: ["a@example.com"],
  });
  assert.deepEqual(outboxEmailPayload(["a@example.com"], false), {
    sendEmail: false,
  });
});

test("outboxEmailDisabled is false for events without the flag (older events keep sending)", () => {
  assert.equal(outboxEmailDisabled({ secuencia: 1 }), false);
  assert.equal(outboxEmailDisabled({ sendEmail: true }), false);
  assert.equal(outboxEmailDisabled(null), false);
  assert.equal(outboxEmailDisabled({ sendEmail: false }), true);
});

test("issue, re-issue and invoice bodies accept sendEmail", () => {
  assert.equal(
    issuePurchaseOrderSchema.parse({ sendEmail: false }).sendEmail,
    false,
  );
  assert.equal(
    reissuePurchaseOrderSchema.parse({ sendEmail: false }).sendEmail,
    false,
  );
  assert.equal(
    crearFacturaSchema.parse({
      dispatchOrderId: 1,
      diasParaVencimiento: 30,
      pago: "CONTADO",
      sendEmail: false,
    }).sendEmail,
    false,
  );
  assert.equal(
    issuePurchaseOrderSchema.safeParse({ sendEmail: "no" }).success,
    false,
  );
});
