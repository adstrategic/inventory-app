import test from "node:test";
import assert from "node:assert/strict";

import { buildPurchaseOrderHtml } from "./purchase-order-html.js";
import { purchaseOrderPdfPayloadSchema } from "./schema.js";

const payload = {
  company: {
    address: "1 Main St",
    contact: "Pablo",
    dumsNo: "1",
    email: "a@example.com",
    logoDataUrl: "data:image/png;base64,AA==",
    name: "CIMA",
    pacaNo: "2",
    phone: "123",
  },
  footerNote: "Note",
  items: [
    { amount: 10, description: "Avocado", index: 1, quantity: 1, unitPrice: 10 },
  ],
  orderDate: "December 8, 2026",
  purchaseOrderNumber: "57",
  terms: { negotiation: "", payment: "", sale: "", ship: "" },
  total: 10,
  vendor: { contact: "", email: "v@example.com", name: "Vendor", phone: "" },
};

test("notes are printed in a NOTES box, escaped", () => {
  const html = buildPurchaseOrderHtml(
    purchaseOrderPdfPayloadSchema.parse({ ...payload, notes: "Call <b>first</b>" }),
  );

  assert.match(html, /NOTES:/);
  assert.match(html, /Call &lt;b&gt;first&lt;\/b&gt;/);
});

test("blank or missing notes leave no NOTES box", () => {
  for (const notes of [undefined, "", "   "]) {
    const html = buildPurchaseOrderHtml(
      purchaseOrderPdfPayloadSchema.parse({ ...payload, notes }),
    );
    assert.doesNotMatch(html, /NOTES:/);
  }
});
