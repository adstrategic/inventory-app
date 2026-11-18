import test from "node:test";
import assert from "node:assert/strict";

import {
  buildDispatchOrderEmailHtml,
  buildDispatchOrderEmailText,
  type DispatchOrderEmailSummary,
} from "./email.service.js";

const summary: DispatchOrderEmailSummary = {
  clientName: "Fresh <Foods> & Co",
  issueDate: "11/18/2026",
  cityInfo: "Miami, Florida, USA",
  pickUpAddress: "123 Dock St",
  vendorName: "Jane",
  totalQuantity: 30,
  totalWeightKg: 450.5,
  items: [
    { product: "Hass Avocado 48", lot: "L-1", quantity: 20, totalWeightKg: 300 },
    {
      product: "Hass Avocado 60",
      dispatchAsDescription: "Hass Avocado 48",
      lot: "L-2",
      quantity: 10,
      totalWeightKg: 150.5,
    },
  ],
};

test("warehouse email html lists every line, escapes input and explains the signature step", () => {
  const html = buildDispatchOrderEmailHtml(42, "CIMA", summary);

  assert.match(html, /Dispatch Order #42/);
  assert.match(html, /Hass Avocado 48/);
  assert.match(html, /Dispatch as: Hass Avocado 48/);
  assert.match(html, /Fresh &lt;Foods&gt; &amp; Co/);
  assert.doesNotMatch(html, /<Foods>/);
  assert.match(html, /signed document/i);
});

test("warehouse email text mirrors the lines and totals", () => {
  const text = buildDispatchOrderEmailText(42, undefined, summary);

  assert.match(text, /1\. Hass Avocado 48 \| Lot: L-1 \| Qty: 20/);
  assert.match(text, /2\. Hass Avocado 60 \[dispatch as: Hass Avocado 48\]/);
  assert.match(text, /Total: 30 units/);
  assert.match(text, /Upload the signed document/);
});
