import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computeItemsSignature } from "./dispatch-order.utils.js";

const base = {
  DOUInvcaruniId: 1,
  DOUDispatchAsInvcaruniId: null,
  DOULote: "L1",
  DOUNroDocumento: "D1",
  DOUCantidad: 5,
  DOUVrUnitario: 10,
  DOUDescuento: 0,
  DOUTieneImpuesto: false,
};

describe("computeItemsSignature", () => {
  it("is the same when a value is changed and put back", () => {
    const original = computeItemsSignature([base]);
    const edited = computeItemsSignature([{ ...base, DOUCantidad: 6 }]);
    const reverted = computeItemsSignature([{ ...base, DOUCantidad: 5 }]);
    assert.notEqual(original, edited);
    assert.equal(original, reverted);
  });

  it("keeps old signatures for empty pallets and detects typed ones", () => {
    const original = computeItemsSignature([base]);
    assert.equal(
      original,
      computeItemsSignature([{ ...base, DOUPallets: null }]),
    );
    const typed = computeItemsSignature([{ ...base, DOUPallets: 3 }]);
    assert.notEqual(original, typed);
    assert.equal(
      typed,
      computeItemsSignature([{ ...base, DOUPallets: "3.00" }]),
    );
    assert.notEqual(
      original,
      computeItemsSignature([{ ...base, DOUPallets: 0 }]),
    );
  });

  it("ignores row order and numeric string/number differences", () => {
    const other = { ...base, DOUInvcaruniId: 2, DOULote: "L2" };
    const a = computeItemsSignature([base, other]);
    const b = computeItemsSignature([
      { ...other, DOUCantidad: "5", DOUVrUnitario: "10.00" },
      base,
    ]);
    assert.equal(a, b);
  });

  it("detects removed items, price, discount, tax and dispatch-as changes", () => {
    const original = computeItemsSignature([base, { ...base, DOULote: "L2" }]);
    assert.notEqual(original, computeItemsSignature([base]));
    for (const change of [
      { DOUVrUnitario: 11 },
      { DOUDescuento: 5 },
      { DOUTieneImpuesto: true },
      { DOUDispatchAsInvcaruniId: 9 },
    ]) {
      assert.notEqual(
        computeItemsSignature([base]),
        computeItemsSignature([{ ...base, ...change }]),
      );
    }
  });
});
