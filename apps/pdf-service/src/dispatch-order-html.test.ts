import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildDispatchOrderHtml } from "./dispatch-order-html.js";
import type { DispatchOrderPdfPayload } from "./schema.js";

const basePayload = (
  overrides: Partial<DispatchOrderPdfPayload> = {},
): DispatchOrderPdfPayload => ({
  cityInfo: "Miami, FL, USA",
  company: { logoDataUrl: "data:image/png;base64,xx" },
  dispatchOrderNumber: "1042",
  issueDate: "September 3, 2026",
  items: [
    { lot: "881", product: "Tahiti Lime", quantity: 10, totalWeightKg: 180 },
  ],
  pacaTerms: "PACA terms",
  pickUpAddress: "1 Warehouse Rd",
  businessName: "Acme Foods LLC",
  clientName: "Acme Foods",
  dropOffAddress: "9 Customer Ave",
  totalQuantity: 10,
  totalWeightKg: 180,
  vendorName: "Vendor",
  ...overrides,
});

describe("buildDispatchOrderHtml", () => {
  it("renders the substitution note for a warehouse line", () => {
    const html = buildDispatchOrderHtml(
      basePayload({
        copyLabel: "WAREHOUSE COPY",
        items: [
          {
            lot: "903",
            product: "Mandarine Lime",
            quantity: 5,
            totalWeightKg: 90,
            dispatchAsDescription: "Tahiti Lime",
          },
        ],
      }),
    );

    assert.ok(html.includes("Mandarine Lime"));
    assert.ok(html.includes("DISPATCH AS: Tahiti Lime"));
    // The class is always defined in <style>; assert it is actually applied.
    assert.ok(html.includes('class="substitution-note"'));
  });

  it("keeps the note inside the product cell, not as its own row", () => {
    const html = buildDispatchOrderHtml(
      basePayload({
        items: [
          {
            lot: "903",
            product: "Mandarine Lime",
            quantity: 5,
            totalWeightKg: 90,
            dispatchAsDescription: "Tahiti Lime",
          },
        ],
      }),
    );

    // A separate row would read as an extra line item to the picker.
    assert.ok(!html.includes("colspan"));
    assert.match(
      html,
      /<td>Mandarine Lime<div class="substitution-note">/,
    );
    // One data row plus the totals row.
    assert.equal(html.match(/<tr>/g)?.length, 3);
  });

  it("uses only characters Helvetica can render in the note", () => {
    const html = buildDispatchOrderHtml(
      basePayload({
        items: [
          {
            lot: "903",
            product: "Mandarine Lime",
            quantity: 5,
            totalWeightKg: 90,
            dispatchAsDescription: "Tahiti Lime",
          },
        ],
      }),
    );

    const note = html.match(
      /<div class="substitution-note">([\s\S]*?)<\/div>/,
    )?.[1];
    assert.ok(note);
    // Non-ASCII here shows up as tofu in the PDF (U+26A0 did).
    assert.ok(!/[^\x00-\x7F]/.test(note!), `non-ASCII in note: ${note}`);
  });

  it("renders the copy label when present", () => {
    const html = buildDispatchOrderHtml(
      basePayload({ copyLabel: "WAREHOUSE COPY" }),
    );

    assert.ok(html.includes("WAREHOUSE COPY"));
  });

  it("omits the copy label and note on a client copy", () => {
    const html = buildDispatchOrderHtml(
      basePayload({
        items: [
          { lot: "881, 903", product: "Tahiti Lime", quantity: 15, totalWeightKg: 270 },
        ],
        totalQuantity: 15,
        totalWeightKg: 270,
      }),
    );

    assert.ok(!html.includes("WAREHOUSE COPY"));
    assert.ok(!html.includes("DISPATCH AS"));
    assert.ok(!html.includes('class="substitution-note"'));
    assert.ok(html.includes("881, 903"));
  });

  it("escapes the substitution description", () => {
    const html = buildDispatchOrderHtml(
      basePayload({
        items: [
          {
            lot: "903",
            product: "Mandarine Lime",
            quantity: 5,
            totalWeightKg: 90,
            dispatchAsDescription: '<script>alert("x")</script>',
          },
        ],
      }),
    );

    assert.ok(!html.includes("<script>"));
    assert.ok(html.includes("&lt;script&gt;"));
  });
});

describe("buildDispatchOrderHtml pallets", () => {
  const items = [
    { lot: "881", product: "Tahiti Lime", quantity: 140, totalWeightKg: 180 },
  ];

  it("prints the pallets sent by the backend", () => {
    const html = buildDispatchOrderHtml(
      basePayload({
        items: [{ ...items[0]!, pallets: 3.5 }],
        totalPallets: 3.5,
        totalQuantity: 140,
      }),
    );

    assert.ok(html.includes('<td class="right">3.50</td>'));
    assert.ok(html.includes("<strong>3.50</strong>"));
  });

  it("derives quantity / 70 when the payload has no pallets", () => {
    const html = buildDispatchOrderHtml(
      basePayload({ items, totalQuantity: 140 }),
    );

    assert.ok(html.includes('<td class="right">2.00</td>'));
    assert.ok(html.includes("<strong>2.00</strong>"));
  });
});
