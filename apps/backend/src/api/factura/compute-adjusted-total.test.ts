import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computeAdjustedTotal } from "./compute-adjusted-total.js";

describe("computeAdjustedTotal", () => {
  it("returns the net total when there are no movements", () => {
    assert.equal(computeAdjustedTotal(1000, []), 1000);
  });

  it("subtracts simple credit notes", () => {
    assert.equal(
      computeAdjustedTotal(1000, [{ MCMovementType: "CREDIT_NOTE", MCValor: 200 }]),
      800,
    );
  });

  it("subtracts credit notes with return", () => {
    assert.equal(
      computeAdjustedTotal(1000, [
        { MCMovementType: "CREDIT_NOTE_WITH_RETURN", MCValor: 250 },
      ]),
      750,
    );
  });

  it("adds debit notes", () => {
    assert.equal(
      computeAdjustedTotal(1000, [{ MCMovementType: "DEBIT_NOTE", MCValor: 150 }]),
      1150,
    );
  });

  it("ignores payments, which only move the balance", () => {
    assert.equal(
      computeAdjustedTotal(1000, [
        { MCMovementType: "PAYMENT", MCValor: 400 },
        { MCMovementType: "CREDIT_NOTE", MCValor: 100 },
        { MCMovementType: "DEBIT_NOTE", MCValor: 20 },
      ]),
      920,
    );
  });

  it("accepts Decimal-like string values and rounds to cents", () => {
    assert.equal(
      computeAdjustedTotal(100.1, [
        { MCMovementType: "CREDIT_NOTE", MCValor: "0.2" },
        { MCMovementType: "DEBIT_NOTE", MCValor: "0.1" },
      ]),
      100,
    );
  });
});
