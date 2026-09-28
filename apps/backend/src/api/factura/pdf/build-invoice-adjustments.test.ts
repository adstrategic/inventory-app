import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildInvoiceAdjustments,
  type AdjustmentMovementSource,
} from "./build-invoice-adjustments.js";

const movement = (
  overrides: Partial<AdjustmentMovementSource> = {},
): AdjustmentMovementSource => ({
  MCMovementType: "CREDIT_NOTE",
  MCValor: 100,
  MCNroDocumento: "CN-1",
  MCDescripcion: "Claim: 2 boxes",
  ...overrides,
});

describe("buildInvoiceAdjustments", () => {
  it("lists credit notes as negative amounts", () => {
    assert.deepEqual(buildInvoiceAdjustments([movement()]), [
      {
        type: "CREDIT_NOTE",
        documentNumber: "CN-1",
        description: "Claim: 2 boxes",
        amount: -100,
      },
    ]);
  });

  it("lists a credit note with return as a credit note", () => {
    const [adjustment] = buildInvoiceAdjustments([
      movement({ MCMovementType: "CREDIT_NOTE_WITH_RETURN", MCValor: "45.50" }),
    ]);

    assert.equal(adjustment!.type, "CREDIT_NOTE");
    assert.equal(adjustment!.amount, -45.5);
  });

  it("lists debit notes as positive amounts", () => {
    const [adjustment] = buildInvoiceAdjustments([
      movement({ MCMovementType: "DEBIT_NOTE", MCValor: 30, MCNroDocumento: "DN-4" }),
    ]);

    assert.equal(adjustment!.type, "DEBIT_NOTE");
    assert.equal(adjustment!.documentNumber, "DN-4");
    assert.equal(adjustment!.amount, 30);
  });

  it("leaves payments out and keeps registration order", () => {
    const adjustments = buildInvoiceAdjustments([
      movement({ MCNroDocumento: "CN-1" }),
      movement({ MCMovementType: "PAYMENT", MCNroDocumento: "PAY-1" }),
      movement({ MCMovementType: "DEBIT_NOTE", MCNroDocumento: "DN-1" }),
    ]);

    assert.deepEqual(
      adjustments.map((a) => a.documentNumber),
      ["CN-1", "DN-1"],
    );
  });
});
