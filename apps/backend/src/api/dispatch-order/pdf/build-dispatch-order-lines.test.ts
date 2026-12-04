import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildClientLines,
  buildWarehouseLines,
  sumPallets,
  type DispatchOrderLineSource,
} from "./build-dispatch-order-lines.js";

const TAHITI = 1;
const MANDARINE = 2;

const line = (
  overrides: Partial<DispatchOrderLineSource> = {},
): DispatchOrderLineSource => ({
  DOUInvcaruniId: TAHITI,
  DOUDispatchAsInvcaruniId: null,
  DOULote: "881",
  DOUCantidad: 10,
  DOUPesoTotalKg: 180,
  invcaruni: { CKDescripcion: "Tahiti Lime" },
  dispatchAsInvcaruni: null,
  ...overrides,
});

/** 10 Tahiti from lot 881, plus 5 Mandarine from lot 903 dispatched as Tahiti. */
const substitutionScenario: DispatchOrderLineSource[] = [
  line(),
  line({
    DOUInvcaruniId: MANDARINE,
    DOUDispatchAsInvcaruniId: TAHITI,
    DOULote: "903",
    DOUCantidad: 5,
    DOUPesoTotalKg: 90,
    invcaruni: { CKDescripcion: "Mandarine Lime" },
    dispatchAsInvcaruni: { CKDescripcion: "Tahiti Lime" },
  }),
];

describe("buildWarehouseLines", () => {
  it("keeps one row per stored line and names the product to pick", () => {
    const rows = buildWarehouseLines(substitutionScenario);

    assert.equal(rows.length, 2);
    assert.equal(rows[0]!.product, "Tahiti Lime");
    assert.equal(rows[1]!.product, "Mandarine Lime");
  });

  it("annotates a substituted line with the description it ships under", () => {
    const rows = buildWarehouseLines(substitutionScenario);

    assert.equal(rows[0]!.dispatchAsDescription, undefined);
    assert.equal(rows[1]!.dispatchAsDescription, "Tahiti Lime");
  });

  it("falls back to N/A when the product relation is missing", () => {
    const rows = buildWarehouseLines([line({ invcaruni: null })]);

    assert.equal(rows[0]!.product, "N/A");
  });
});

describe("buildClientLines", () => {
  it("merges rows sharing both effective product and lot", () => {
    const rows = buildClientLines([
      line({ DOUCantidad: 10, DOUPesoTotalKg: 180 }),
      line({ DOUCantidad: 5, DOUPesoTotalKg: 90 }),
    ]);

    assert.equal(rows.length, 1);
    assert.equal(rows[0]!.product, "Tahiti Lime");
    assert.equal(rows[0]!.lot, "881");
    assert.equal(rows[0]!.quantity, 15);
    assert.equal(rows[0]!.totalWeightKg, 270);
  });

  it("keeps the same product on different lots as separate rows", () => {
    const rows = buildClientLines([
      line({ DOULote: "1368", DOUCantidad: 4 }),
      line({ DOULote: "1373", DOUCantidad: 66 }),
    ]);

    assert.equal(rows.length, 2);
    assert.deepEqual(
      rows.map((r) => r.lot),
      ["1368", "1373"],
    );
    assert.deepEqual(
      rows.map((r) => r.quantity),
      [4, 66],
    );
  });

  it("keeps a substituted line on a different lot as its own row", () => {
    const rows = buildClientLines(substitutionScenario);

    assert.equal(rows.length, 2);
    assert.deepEqual(
      rows.map((r) => r.lot),
      ["881", "903"],
    );
  });

  it("still merges a substituted line sharing the dispatched product and lot", () => {
    const rows = buildClientLines([
      line(),
      line({
        DOUInvcaruniId: MANDARINE,
        DOUDispatchAsInvcaruniId: TAHITI,
        DOULote: "881",
        DOUCantidad: 5,
        DOUPesoTotalKg: 90,
        invcaruni: { CKDescripcion: "Mandarine Lime" },
        dispatchAsInvcaruni: { CKDescripcion: "Tahiti Lime" },
      }),
    ]);

    assert.equal(rows.length, 1);
    assert.equal(rows[0]!.product, "Tahiti Lime");
    assert.equal(rows[0]!.quantity, 15);
  });

  it("never leaks the real product name of a substituted line", () => {
    const rendered = JSON.stringify(buildClientLines(substitutionScenario));

    assert.ok(!rendered.includes("Mandarine"));
  });

  it("omits the warehouse-only annotation", () => {
    const rows = buildClientLines(substitutionScenario);

    assert.equal(rows[0]!.dispatchAsDescription, undefined);
  });

  it("preserves the order totals it regroups", () => {
    const rows = buildClientLines(substitutionScenario);
    const rawQuantity = substitutionScenario.reduce(
      (sum, l) => sum + Number(l.DOUCantidad),
      0,
    );
    const rawWeight = substitutionScenario.reduce(
      (sum, l) => sum + Number(l.DOUPesoTotalKg),
      0,
    );

    assert.equal(
      rows.reduce((sum, r) => sum + r.quantity, 0),
      rawQuantity,
    );
    assert.equal(
      rows.reduce((sum, r) => sum + r.totalWeightKg, 0),
      rawWeight,
    );
  });

  it("keeps genuinely different products apart", () => {
    const rows = buildClientLines([
      line(),
      line({
        DOUInvcaruniId: MANDARINE,
        DOULote: "903",
        DOUCantidad: 5,
        invcaruni: { CKDescripcion: "Mandarine Lime" },
      }),
    ]);

    assert.equal(rows.length, 2);
    assert.deepEqual(
      rows.map((r) => r.product),
      ["Tahiti Lime", "Mandarine Lime"],
    );
  });

  it("merges repeated lines of the same product and lot", () => {
    const rows = buildClientLines([
      line({ DOUCantidad: 4 }),
      line({ DOUCantidad: 6 }),
    ]);

    assert.equal(rows.length, 1);
    assert.equal(rows[0]!.lot, "881");
    assert.equal(rows[0]!.quantity, 10);
  });

  it("keeps a line without a lot separate from one with a real lot", () => {
    const rows = buildClientLines([line({ DOULote: null }), line()]);

    assert.equal(rows.length, 2);
    assert.deepEqual(
      rows.map((r) => r.lot),
      ["N/A", "881"],
    );
  });

  it("keeps N/A when a row has no lot", () => {
    const rows = buildClientLines([line({ DOULote: null })]);

    assert.equal(rows[0]!.lot, "N/A");
  });
});

describe("pallets", () => {
  it("derives quantity / 70 when left empty and keeps typed values", () => {
    const rows = buildWarehouseLines([
      line({ DOUCantidad: 140 }),
      line({ DOUCantidad: 140, DOUPallets: null }),
      line({ DOUCantidad: 100, DOUPallets: "3.00" }),
      line({ DOUCantidad: 100, DOUPallets: 0 }),
    ]);

    assert.deepEqual(
      rows.map((row) => row.pallets),
      [2, 2, 3, 0],
    );
  });

  it("sums typed and derived values when the client copy merges rows", () => {
    const lines = [line({ DOUCantidad: 140 }), line({ DOUPallets: 3.5 })];

    assert.equal(buildClientLines(lines)[0]!.pallets, 5.5);
    assert.equal(sumPallets(lines), 5.5);
  });
});
