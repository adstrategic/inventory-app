import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  issuedInvoiceLines,
  mergeInvoiceLines,
  type InvoiceLineSource,
} from "./merge-invoice-lines.js";

const TAHITI = 1;
const MANDARINE = 2;

const line = (
  overrides: Partial<InvoiceLineSource> = {},
): InvoiceLineSource => ({
  FUInvcaruniId: TAHITI,
  FUDispatchAsInvcaruniId: null,
  FUCantidad: 10,
  FUVrUnitario: 12,
  FUVrNeto: 120,
  FUDescuento: 0,
  invcaruni: { CKDescripcion: "Tahiti Lime" },
  dispatchAsInvcaruni: null,
  ...overrides,
});

/** 5 Mandarine invoiced as Tahiti Lime. */
const substituted = (
  overrides: Partial<InvoiceLineSource> = {},
): InvoiceLineSource =>
  line({
    FUInvcaruniId: MANDARINE,
    FUDispatchAsInvcaruniId: TAHITI,
    FUCantidad: 5,
    FUVrUnitario: 12,
    FUVrNeto: 60,
    invcaruni: { CKDescripcion: "Mandarine Lime" },
    dispatchAsInvcaruni: { CKDescripcion: "Tahiti Lime" },
    ...overrides,
  });

describe("issuedInvoiceLines", () => {
  it("drops the negative lines written by a credit note with return", () => {
    const issued = { ...line(), FUMovCXCId: null };
    const returned = {
      ...line({ FUCantidad: -2, FUVrNeto: -24 }),
      FUMovCXCId: 77,
    };

    const rows = issuedInvoiceLines([issued, returned]);

    assert.deepEqual(rows, [issued]);
  });

  it("keeps the issued quantity on the merged PDF line", () => {
    const rows = mergeInvoiceLines(
      issuedInvoiceLines([
        { ...line(), FUMovCXCId: null },
        { ...line({ FUCantidad: -2, FUVrNeto: -24 }), FUMovCXCId: 77 },
      ]),
    );

    assert.equal(rows.length, 1);
    assert.equal(rows[0]!.quantity, 10);
    assert.equal(rows[0]!.amount, 120);
  });
});

describe("mergeInvoiceLines", () => {
  it("prints the substitute description, not the real product", () => {
    const rows = mergeInvoiceLines([substituted()]);

    assert.equal(rows[0]!.description, "Tahiti Lime");
  });

  it("merges lines sharing product, unit price and discount", () => {
    const rows = mergeInvoiceLines([line(), substituted()]);

    assert.equal(rows.length, 1);
    assert.equal(rows[0]!.description, "Tahiti Lime");
    assert.equal(rows[0]!.quantity, 15);
    assert.equal(rows[0]!.unitPrice, 12);
    assert.equal(rows[0]!.amount, 180);
  });

  it("keeps lines separate when the unit price differs", () => {
    const rows = mergeInvoiceLines([
      line(),
      substituted({ FUVrUnitario: 10, FUVrNeto: 50 }),
    ]);

    assert.equal(rows.length, 2);
    assert.deepEqual(
      rows.map((r) => r.unitPrice),
      [12, 10],
    );
  });

  it("keeps lines separate when only the discount differs", () => {
    const rows = mergeInvoiceLines([
      line(),
      substituted({ FUDescuento: 5, FUVrNeto: 57 }),
    ]);

    assert.equal(rows.length, 2);
  });

  it("leaves the invoice total unchanged whether or not lines merge", () => {
    const merging = [line(), substituted()];
    const notMerging = [line(), substituted({ FUVrUnitario: 10, FUVrNeto: 50 })];
    const sum = (rows: ReturnType<typeof mergeInvoiceLines>) =>
      rows.reduce((total, r) => total + r.amount, 0);

    assert.equal(sum(mergeInvoiceLines(merging)), 180);
    assert.equal(sum(mergeInvoiceLines(notMerging)), 170);
  });

  it("keeps printed unitPrice * quantity reconciled with amount", () => {
    const rows = mergeInvoiceLines([line(), substituted()]);

    assert.equal(rows[0]!.unitPrice * rows[0]!.quantity, rows[0]!.amount);
  });

  it("numbers rows consecutively after merging", () => {
    const rows = mergeInvoiceLines([
      line(),
      substituted(),
      line({
        FUInvcaruniId: MANDARINE,
        FUCantidad: 3,
        FUVrNeto: 36,
        invcaruni: { CKDescripcion: "Mandarine Lime" },
      }),
    ]);

    assert.deepEqual(
      rows.map((r) => r.index),
      [1, 2],
    );
  });

  it("compares Decimal-like values by numeric equality, not identity", () => {
    // Prisma hands back Decimal objects; two distinct instances of the same value
    // must still merge.
    const decimal = (value: number) => ({
      toString: () => String(value),
      valueOf: () => value,
    });
    const rows = mergeInvoiceLines([
      line({ FUVrUnitario: decimal(12), FUVrNeto: decimal(120) }),
      substituted({ FUVrUnitario: decimal(12), FUVrNeto: decimal(60) }),
    ]);

    assert.equal(rows.length, 1);
    assert.equal(rows[0]!.amount, 180);
  });

  it("passes through an invoice with no substitutions unchanged", () => {
    const rows = mergeInvoiceLines([
      line(),
      line({
        FUInvcaruniId: MANDARINE,
        FUCantidad: 5,
        FUVrNeto: 60,
        invcaruni: { CKDescripcion: "Mandarine Lime" },
      }),
    ]);

    assert.deepEqual(
      rows.map((r) => r.description),
      ["Tahiti Lime", "Mandarine Lime"],
    );
  });
});
