import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computeInventorySubtotal } from "./compute-inventory-subtotal.js";

const noNotes = new Map<number, { credito: number; debito: number }>();

describe("computeInventorySubtotal", () => {
  it("sums the net value of the invoices that costed the lot", () => {
    const result = computeInventorySubtotal(
      [
        { PIGId: 1, PIGValorTotalNeto: 1000 },
        { PIGId: 2, PIGValorTotalNeto: 250 },
      ],
      noNotes,
      [],
    );
    assert.deepEqual(result, { isEstimated: false, subtotal: 1250 });
  });

  it("subtracts credit notes and adds debit notes", () => {
    const result = computeInventorySubtotal(
      [{ PIGId: 1, PIGValorTotalNeto: 1000 }],
      new Map([[1, { credito: 120, debito: 30 }]]),
      [],
    );
    assert.deepEqual(result, { isEstimated: false, subtotal: 910 });
  });

  it("values receptions with no supplier invoice at the cost they entered inventory at", () => {
    const result = computeInventorySubtotal(
      [],
      noNotes,
      [
        { quantity: 1080, unitCost: 17 },
        { quantity: 2080, unitCost: 16 },
      ],
    );
    assert.deepEqual(result, { isEstimated: true, subtotal: 51640 });
  });

  it("adds uninvoiced receptions on top of the invoiced ones", () => {
    const result = computeInventorySubtotal(
      [{ PIGId: 1, PIGValorTotalNeto: 18360 }],
      noNotes,
      [{ quantity: 2080, unitCost: 16 }],
    );
    assert.deepEqual(result, { isEstimated: true, subtotal: 51640 });
  });

  it("is not an estimate once every reception is invoiced", () => {
    const result = computeInventorySubtotal(
      [{ PIGId: 1, PIGValorTotalNeto: 51640 }],
      noNotes,
      [],
    );
    assert.equal(result.isEstimated, false);
  });

  it("is an estimate when nothing has been invoiced or received yet", () => {
    assert.deepEqual(computeInventorySubtotal([], noNotes, []), {
      isEstimated: true,
      subtotal: 0,
    });
  });

  it("accepts Decimal-like string values from Prisma", () => {
    const result = computeInventorySubtotal(
      [{ PIGId: 1, PIGValorTotalNeto: "12.75" }],
      noNotes,
      [{ quantity: "10.00", unitCost: "1.005" }],
    );
    assert.deepEqual(result, { isEstimated: true, subtotal: 22.8 });
  });

  it("treats a reception that entered at zero cost as zero rather than NaN", () => {
    const result = computeInventorySubtotal(
      [],
      noNotes,
      [{ quantity: 100, unitCost: null }],
    );
    assert.deepEqual(result, { isEstimated: true, subtotal: 0 });
  });
});
