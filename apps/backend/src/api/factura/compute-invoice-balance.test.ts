import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computeInvoiceBalance } from "./compute-invoice-balance.js";

describe("computeInvoiceBalance", () => {
  it("returns the net total when there are no movements", () => {
    assert.equal(computeInvoiceBalance(1000, []), 1000);
  });

  it("subtracts payments", () => {
    assert.equal(
      computeInvoiceBalance(1000, [
        { MCMovementType: "PAYMENT", MCValor: 300 },
        { MCMovementType: "PAYMENT", MCValor: 200 },
      ]),
      500,
    );
  });

  it("adds debit notes", () => {
    assert.equal(
      computeInvoiceBalance(1000, [
        { MCMovementType: "DEBIT_NOTE", MCValor: 150 },
      ]),
      1150,
    );
  });

  it("ignores credit notes, which are applied to the balance at creation time", () => {
    assert.equal(
      computeInvoiceBalance(1000, [
        { MCMovementType: "CREDIT_NOTE", MCValor: 400 },
        { MCMovementType: "CREDIT_NOTE_WITH_RETURN", MCValor: 250 },
      ]),
      1000,
    );
  });

  it("combines payments and debit notes", () => {
    assert.equal(
      computeInvoiceBalance(1000, [
        { MCMovementType: "PAYMENT", MCValor: 400 },
        { MCMovementType: "DEBIT_NOTE", MCValor: 100 },
        { MCMovementType: "CREDIT_NOTE", MCValor: 50 },
      ]),
      700,
    );
  });

  it("accepts Decimal-like string values from Prisma", () => {
    assert.equal(
      computeInvoiceBalance(1000, [
        { MCMovementType: "PAYMENT", MCValor: "250.50" },
      ]),
      749.5,
    );
  });

  it("goes negative when payments exceed the total", () => {
    assert.equal(
      computeInvoiceBalance(100, [{ MCMovementType: "PAYMENT", MCValor: 150 }]),
      -50,
    );
  });
});
