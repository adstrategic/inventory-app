import test from "node:test";
import assert from "node:assert/strict";

import {
  purchaseOrderPdfFileName,
  purchaseOrderPdfKind,
} from "./purchase-order-pdf-name.js";

test("the first issue keeps the plain name", () => {
  const kind = purchaseOrderPdfKind({ secuencia: 1, nro: 1389 });
  assert.equal(kind, "ISSUED");
  assert.equal(purchaseOrderPdfFileName(1389, kind), "purchase-order-1389.pdf");
});

test("a re-issue is marked as reissued", () => {
  const kind = purchaseOrderPdfKind({ nro: 1389, reissue: true });
  assert.equal(kind, "REISSUED");
  assert.equal(
    purchaseOrderPdfFileName(1389, kind),
    "purchase-order-1389-reissued.pdf",
  );
});

test("an invoice price update is marked as invoiced prices", () => {
  // These events also carry reissue: true; the reason wins.
  const kind = purchaseOrderPdfKind({
    nro: 1389,
    reissue: true,
    reason: "INVOICE_PRICE_UPDATE",
    sendEmail: false,
  });
  assert.equal(kind, "INVOICED_PRICES");
  assert.equal(
    purchaseOrderPdfFileName(1389, kind),
    "purchase-order-1389-invoiced-prices.pdf",
  );
});

test("a missing payload is a first issue", () => {
  assert.equal(purchaseOrderPdfKind(null), "ISSUED");
});
