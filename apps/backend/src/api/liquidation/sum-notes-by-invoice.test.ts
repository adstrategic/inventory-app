import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sumNotesByInvoice } from "./sum-notes-by-invoice.js";

describe("sumNotesByInvoice", () => {
  it("returns an empty map for no movements", () => {
    assert.equal(sumNotesByInvoice([]).size, 0);
  });

  it("accumulates credit notes per invoice", () => {
    const result = sumNotesByInvoice([
      { MCPPayableInvoiceId: 1, MCPMovementType: "CREDIT_NOTE", MCPValor: 100 },
      { MCPPayableInvoiceId: 1, MCPMovementType: "CREDIT_NOTE", MCPValor: 50 },
    ]);
    assert.deepEqual(result.get(1), { credito: 150, debito: 0 });
  });

  it("accumulates debit notes per invoice", () => {
    const result = sumNotesByInvoice([
      { MCPPayableInvoiceId: 7, MCPMovementType: "DEBIT_NOTE", MCPValor: 25 },
    ]);
    assert.deepEqual(result.get(7), { credito: 0, debito: 25 });
  });

  it("keeps invoices separate", () => {
    const result = sumNotesByInvoice([
      { MCPPayableInvoiceId: 1, MCPMovementType: "CREDIT_NOTE", MCPValor: 10 },
      { MCPPayableInvoiceId: 2, MCPMovementType: "DEBIT_NOTE", MCPValor: 20 },
    ]);
    assert.deepEqual(result.get(1), { credito: 10, debito: 0 });
    assert.deepEqual(result.get(2), { credito: 0, debito: 20 });
  });

  it("ignores payments, which move the balance rather than the cost of goods", () => {
    const result = sumNotesByInvoice([
      { MCPPayableInvoiceId: 1, MCPMovementType: "PAYMENT", MCPValor: 900 },
      { MCPPayableInvoiceId: 1, MCPMovementType: "CREDIT_NOTE", MCPValor: 40 },
    ]);
    assert.deepEqual(result.get(1), { credito: 40, debito: 0 });
  });

  it("accepts Decimal-like string values from Prisma", () => {
    const result = sumNotesByInvoice([
      {
        MCPPayableInvoiceId: 3,
        MCPMovementType: "DEBIT_NOTE",
        MCPValor: "12.75",
      },
    ]);
    assert.deepEqual(result.get(3), { credito: 0, debito: 12.75 });
  });
});
