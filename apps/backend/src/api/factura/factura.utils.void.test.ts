import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pendingQuantitiesForVoid } from "./factura.utils.js";

const line = (
  FUId: number,
  FUCantidad: number,
  extra: Partial<{
    FUInvcaruniId: number;
    FULote: string;
    FULoteNroDocumento: string;
    FUOriginalItemId: number | null;
  }> = {},
) => ({
  FUId,
  FUCantidad,
  FUInvcaruniId: 24,
  FULote: "1380",
  FULoteNroDocumento: "1381",
  FUOriginalItemId: null,
  ...extra,
});

const summary = (rows: ReturnType<typeof line>[]) =>
  pendingQuantitiesForVoid(rows).map(({ item, cantidad }) => [
    item.FUId,
    cantidad,
  ]);

describe("pendingQuantitiesForVoid", () => {
  it("returns every invoiced line when nothing was returned", () => {
    assert.deepEqual(
      summary([
        line(792, 140),
        line(793, 70, { FUInvcaruniId: 27 }),
        line(794, 4, { FUInvcaruniId: 27 }),
        line(795, 66, { FUInvcaruniId: 26 }),
      ]),
      [
        [792, 140],
        [793, 70],
        [794, 4],
        [795, 66],
      ],
    );
  });

  it("subtracts a partial credit-note return linked to its line", () => {
    assert.deepEqual(
      summary([line(1, 100), line(2, -30, { FUOriginalItemId: 1 })]),
      [[1, 70]],
    );
  });

  it("omits a line that was fully returned", () => {
    assert.deepEqual(
      summary([
        line(1, 100),
        line(2, 50, { FUInvcaruniId: 27 }),
        line(3, -100, { FUOriginalItemId: 1 }),
      ]),
      [[2, 50]],
    );
  });

  it("allocates legacy returns without a link across lines of the same product and lot in order", () => {
    assert.deepEqual(
      summary([line(1, 10), line(2, 20), line(3, -15)]),
      [[2, 15]],
    );
  });
});
