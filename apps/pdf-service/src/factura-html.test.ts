import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildFacturaHtml } from "./factura-html.js";
import type { FacturaPdfPayload } from "./schema.js";

const basePayload = (
  overrides: Partial<FacturaPdfPayload> = {},
): FacturaPdfPayload => ({
  adjustments: [],
  client: {
    address: "1 Client St",
    contact: "Contact",
    email: "client@example.com",
    name: "Client",
    phone: "555",
  },
  company: {
    address: "1 Company Rd",
    email: "company@example.com",
    logoDataUrl: "data:image/png;base64,xx",
    name: "Company",
    phone: "555",
  },
  invoice: { dueDate: "October 28, 2026", issueDate: "September 28, 2026", number: "0042" },
  items: [
    { amount: 1000, description: "Tahiti Lime", index: 1, quantity: 10, unitPrice: 100 },
  ],
  pacaTerms: "PACA terms",
  totals: { adjustedTotal: 1000, discount: 0, subtotal: 1000, total: 1000 },
  wireTransferInstructions: "Wire",
  ...overrides,
});

describe("buildFacturaHtml", () => {
  it("prints only the invoice total when there are no notes", () => {
    const html = buildFacturaHtml(basePayload());

    assert.ok(html.includes("<strong>Invoice total:</strong><strong>$1000.00</strong>"));
    assert.ok(!html.includes("Adjusted total"));
  });

  it("lists each note and headlines the adjusted total", () => {
    const html = buildFacturaHtml(
      basePayload({
        adjustments: [
          {
            type: "CREDIT_NOTE",
            documentNumber: "CN-1",
            description: "Claim: 2 boxes",
            amount: -200,
          },
          {
            type: "DEBIT_NOTE",
            documentNumber: "DN-1",
            description: "",
            amount: 20,
          },
        ],
        totals: { adjustedTotal: 820, discount: 0, subtotal: 1000, total: 1000 },
      }),
    );

    assert.ok(html.includes("<span>Invoice total:</span><span>$1000.00</span>"));
    assert.ok(html.includes("Credit note CN-1"));
    assert.ok(html.includes("Claim: 2 boxes"));
    assert.ok(html.includes("- $200.00"));
    assert.ok(html.includes("Debit note DN-1"));
    assert.ok(html.includes("+ $20.00"));
    assert.ok(html.includes("<strong>Adjusted total:</strong><strong>$820.00</strong>"));
  });

  it("derives the adjusted total from the notes when the backend omits it", () => {
    const html = buildFacturaHtml(
      basePayload({
        adjustments: [
          { type: "CREDIT_NOTE", documentNumber: "CN-1", description: "", amount: -150 },
        ],
        totals: { discount: 0, subtotal: 1000, total: 1000 },
      }),
    );

    assert.ok(html.includes("<strong>Adjusted total:</strong><strong>$850.00</strong>"));
  });

  it("escapes note descriptions", () => {
    const html = buildFacturaHtml(
      basePayload({
        adjustments: [
          {
            type: "CREDIT_NOTE",
            documentNumber: "CN-1",
            description: "<script>x</script>",
            amount: -10,
          },
        ],
        totals: { adjustedTotal: 990, discount: 0, subtotal: 1000, total: 1000 },
      }),
    );

    assert.ok(!html.includes("<script>x</script>"));
    assert.ok(html.includes("&lt;script&gt;x&lt;/script&gt;"));
  });
});
