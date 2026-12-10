import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildLiquidationHtml } from "./liquidation-html.js";
import type { LiquidationPdfPayload } from "./schema.js";

const basePayload = (
  overrides: Partial<LiquidationPdfPayload> = {},
): LiquidationPdfPayload => ({
  arrivalDate: "January 15, 2026",
  boxesLeft: 0,
  boxesLeftToArrive: 0,
  company: {
    address: "123 Main",
    dumsNo: "1",
    email: "a@b.com",
    logoDataUrl: "data:image/png;base64,xx",
    name: "CIMA",
    pacaNo: "2",
    phone: "555",
  },
  expenses: [],
  expensesSubtotal: 0,
  grandTotal: 100,
  inventorySubtotal: 50,
  inventorySubtotalIsEstimated: false,
  notes: null,
  purchaseOrderNumber: "1001",
  sales: [],
  supplierName: "Supplier",
  totalBoxes: 100,
  totalExpenses: 50,
  totalSales: 150,
  ...overrides,
});

describe("buildLiquidationHtml titles", () => {
  it("shows partial title and left-to-arrive subtitle when both apply", () => {
    const html = buildLiquidationHtml(
      basePayload({ boxesLeft: 12, boxesLeftToArrive: 8 }),
    );
    assert.match(html, /Partial liquidation: 12 boxes left/);
    assert.match(html, /8 boxes left to arrive/);
  });

  it("shows partial title without arrive subtitle when PO is fully received", () => {
    const html = buildLiquidationHtml(
      basePayload({ boxesLeft: 5, boxesLeftToArrive: 0 }),
    );
    assert.match(html, /Partial liquidation: 5 boxes left/);
    assert.doesNotMatch(html, /left to arrive/);
  });

  it("shows only left-to-arrive when stock is cleared but PO incomplete", () => {
    const html = buildLiquidationHtml(
      basePayload({ boxesLeft: 0, boxesLeftToArrive: 20 }),
    );
    assert.doesNotMatch(html, /Partial liquidation/);
    assert.doesNotMatch(html, /Closed liquidation/);
    assert.match(html, /20 boxes left to arrive/);
  });

  it("shows closed liquidation when stock and arrivals are complete", () => {
    const html = buildLiquidationHtml(
      basePayload({ boxesLeft: 0, boxesLeftToArrive: 0 }),
    );
    assert.match(html, /Closed liquidation/);
    assert.doesNotMatch(html, /Partial liquidation/);
    assert.doesNotMatch(html, /left to arrive/);
  });
});

describe("buildLiquidationHtml inventory subtotal", () => {
  it("flags the subtotal when it is not fully backed by supplier invoices", () => {
    const html = buildLiquidationHtml(
      basePayload({ inventorySubtotalIsEstimated: true }),
    );
    assert.match(html, /Estimated — awaiting supplier invoice/);
  });

  it("prints no estimate note once the lot is fully invoiced", () => {
    const html = buildLiquidationHtml(
      basePayload({ inventorySubtotalIsEstimated: false }),
    );
    assert.doesNotMatch(html, /Estimated/);
  });

  it("still labels the row Subtotal Inventory when estimated", () => {
    const html = buildLiquidationHtml(
      basePayload({ inventorySubtotalIsEstimated: true }),
    );
    assert.match(html, /Subtotal Inventory/);
  });
});

describe("buildLiquidationHtml grand total", () => {
  it("marks negative grand total amount as negative", () => {
    const html = buildLiquidationHtml(basePayload({ grandTotal: -250.5 }));
    assert.match(
      html,
      /<td class="amount negative">-\$250\.50<\/td>/,
    );
  });

  it("does not mark non-negative grand total as negative", () => {
    const html = buildLiquidationHtml(basePayload({ grandTotal: 0 }));
    assert.doesNotMatch(html, /amount negative/);
  });
});
