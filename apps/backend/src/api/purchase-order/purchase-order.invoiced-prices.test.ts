import test from "node:test";
import assert from "node:assert/strict";

import {
  buildPurchaseOrderRows,
  computeInvoicedUnitPrice,
  decidePurchaseOrderLinePrice,
} from "./purchase-order.invoiced-prices.js";

const line = (cantidad: number | null, vrUnitario: number) => ({
  cantidad,
  vrUnitario,
  vrNeto: Math.round((cantidad ?? 1) * vrUnitario * 100) / 100,
});

test("the invoiced price is the quantity-weighted average", () => {
  assert.equal(
    computeInvoicedUnitPrice([line(60, 10), line(40, 12)]),
    10.8,
  );
  assert.equal(computeInvoicedUnitPrice([]), null);
});

test("billed at the agreed price: nothing changes and no new PDF", () => {
  const decision = decidePurchaseOrderLinePrice({
    current: 9.5,
    agreed: null,
    invoiced: [line(100, 9.5)],
    billedNow: [line(100, 9.5)],
  });
  assert.deepEqual(decision, {
    price: 9.5,
    agreed: null,
    priceChanged: false,
    needsNewPdf: false,
    changed: false,
  });
});

test("billed at another price: the PO follows, remembers the agreed price and needs a PDF", () => {
  const decision = decidePurchaseOrderLinePrice({
    current: 9.5,
    agreed: null,
    invoiced: [line(100, 10)],
    billedNow: [line(100, 10)],
  });
  assert.deepEqual(decision, {
    price: 10,
    agreed: 9.5,
    priceChanged: true,
    needsNewPdf: true,
    changed: true,
  });
});

test("a second invoice averages and keeps the first agreed price", () => {
  const decision = decidePurchaseOrderLinePrice({
    current: 10,
    agreed: 9.5,
    invoiced: [line(60, 10), line(40, 12)],
    billedNow: [line(40, 12)],
  });
  assert.deepEqual(decision, {
    price: 10.8,
    agreed: 9.5,
    priceChanged: true,
    needsNewPdf: true,
    changed: true,
  });
});

test("a later invoice at the PO's current price needs no new PDF", () => {
  // First delivery billed at 10 (agreed 9.5) already moved the PO to 10; the
  // second delivery is billed at 10 too, so the printed rows stay the same.
  const decision = decidePurchaseOrderLinePrice({
    current: 10,
    agreed: 9.5,
    invoiced: [line(60, 10), line(40, 10)],
    billedNow: [line(40, 10)],
  });
  assert.equal(decision?.priceChanged, false);
  assert.equal(decision?.needsNewPdf, false);
  assert.equal(decision?.changed, false);
});

test("an average landing on the PO price still records the difference and needs a PDF", () => {
  const decision = decidePurchaseOrderLinePrice({
    current: 10,
    agreed: null,
    invoiced: [line(50, 9), line(50, 11)],
    billedNow: [line(50, 9), line(50, 11)],
  });
  assert.deepEqual(decision, {
    price: 10,
    agreed: 10,
    priceChanged: false,
    needsNewPdf: true,
    changed: true,
  });
});

test("service lines take the invoiced amount", () => {
  const decision = decidePurchaseOrderLinePrice({
    current: 500,
    agreed: null,
    invoiced: [line(null, 650)],
  });
  assert.equal(decision?.price, 650);
  assert.equal(decision?.agreed, 500);
});

test("a line with no agreed price has nothing to remember", () => {
  const decision = decidePurchaseOrderLinePrice({
    current: null,
    agreed: null,
    invoiced: [line(10, 4)],
  });
  assert.equal(decision?.price, 4);
  assert.equal(decision?.agreed, null);
  assert.equal(decision?.priceChanged, true);
});

test("an uninvoiced line prints as one row", () => {
  assert.deepEqual(
    buildPurchaseOrderRows({ cantidad: 100, precio: 9.5, invoiced: [] }),
    [{ quantity: 100, unitPrice: 9.5, amount: 950 }],
  );
});

test("a line billed at two prices prints one row per price", () => {
  const rows = buildPurchaseOrderRows({
    cantidad: 100,
    precio: 10.8,
    invoiced: [line(60, 10), line(40, 12)],
  });
  assert.deepEqual(rows, [
    { quantity: 60, unitPrice: 10, amount: 600 },
    { quantity: 40, unitPrice: 12, amount: 480 },
  ]);
  assert.equal(
    rows.reduce((sum, r) => sum + (r.amount ?? 0), 0),
    1080,
  );
});

test("the quantity still to be invoiced prints at the current price", () => {
  assert.deepEqual(
    buildPurchaseOrderRows({
      cantidad: 100,
      precio: 11,
      invoiced: [line(60, 10), line(20, 13)],
    }),
    [
      { quantity: 60, unitPrice: 10, amount: 600 },
      { quantity: 20, unitPrice: 13, amount: 260 },
      { quantity: 20, unitPrice: 11, amount: 220 },
    ],
  );
});

test("pending quantity at an invoiced price merges into that row", () => {
  assert.deepEqual(
    buildPurchaseOrderRows({
      cantidad: 100,
      precio: 10,
      invoiced: [line(60, 10)],
    }),
    [{ quantity: 100, unitPrice: 10, amount: 1000 }],
  );
});

test("over-received lines print what was invoiced, with no pending row", () => {
  assert.deepEqual(
    buildPurchaseOrderRows({
      cantidad: 100,
      precio: 10.5,
      invoiced: [line(70, 10), line(40, 11)],
    }),
    [
      { quantity: 70, unitPrice: 10, amount: 700 },
      { quantity: 40, unitPrice: 11, amount: 440 },
    ],
  );
});

test("service lines print their amount", () => {
  assert.deepEqual(
    buildPurchaseOrderRows({
      cantidad: null,
      precio: 650,
      invoiced: [line(null, 650)],
    }),
    [{ quantity: 1, unitPrice: 650, amount: 650 }],
  );
});

test("a line with no price (open price) prints with no price or amount", () => {
  assert.deepEqual(
    buildPurchaseOrderRows({ cantidad: 100, precio: null, invoiced: [] }),
    [{ quantity: 100, unitPrice: null, amount: null }],
  );
});

test("an unpriced pending quantity stays apart from the invoiced rows", () => {
  assert.deepEqual(
    buildPurchaseOrderRows({
      cantidad: 100,
      precio: null,
      invoiced: [line(60, 10)],
    }),
    [
      { quantity: 60, unitPrice: 10, amount: 600 },
      { quantity: 40, unitPrice: null, amount: null },
    ],
  );
});

test("an unpriced service line prints with no price or amount", () => {
  assert.deepEqual(
    buildPurchaseOrderRows({ cantidad: null, precio: null, invoiced: [] }),
    [{ quantity: 1, unitPrice: null, amount: null }],
  );
});
