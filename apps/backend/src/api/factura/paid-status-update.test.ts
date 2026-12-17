import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { EstadoFactura } from "../../generated/prisma/enums.js";
import { paidStatusUpdate } from "./paid-status-update.js";

const paidAt = new Date("2026-12-16T10:00:00Z");

describe("paidStatusUpdate", () => {
  it("marks the invoice paid when the balance reaches zero", () => {
    assert.deepEqual(paidStatusUpdate(0, paidAt), {
      FGEstado: EstadoFactura.PAID,
      FGFechaPago: paidAt,
    });
  });

  it("marks the invoice paid when the balance goes below zero", () => {
    assert.deepEqual(paidStatusUpdate(-25, paidAt), {
      FGEstado: EstadoFactura.PAID,
      FGFechaPago: paidAt,
    });
  });

  it("changes nothing while a balance remains", () => {
    assert.deepEqual(paidStatusUpdate(0.01, paidAt), {});
    assert.deepEqual(paidStatusUpdate(315, paidAt), {});
  });

  it("closes an invoice settled by a payment followed by a credit note", () => {
    // Invoice 849: 2,205.00 issued, 1,890.00 paid, then a 315.00 credit note.
    const afterPayment = 2205 - 1890;
    assert.deepEqual(paidStatusUpdate(afterPayment, paidAt), {});
    assert.deepEqual(paidStatusUpdate(afterPayment - 315, paidAt), {
      FGEstado: EstadoFactura.PAID,
      FGFechaPago: paidAt,
    });
  });

  it("ignores floating-point residue below a cent", () => {
    const balance = 0.3 - 0.1 - 0.2 + 1e-12;
    assert.ok(balance > 0);
    assert.equal(paidStatusUpdate(balance, paidAt).FGEstado, EstadoFactura.PAID);
  });

  it("uses the current time when no date is given", () => {
    const before = Date.now();
    const { FGFechaPago } = paidStatusUpdate(0);
    assert.ok(FGFechaPago && FGFechaPago.getTime() >= before);
  });
});
