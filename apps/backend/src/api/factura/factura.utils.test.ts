import test from "node:test";
import assert from "node:assert/strict";

import { sumFacturaReturnsByOriginalItemId } from "./factura.utils.js";

test("sumFacturaReturnsByOriginalItemId uses explicit FUOriginalItemId", () => {
  const totals = sumFacturaReturnsByOriginalItemId(
    [
      {
        FUId: 10,
        FUInvcaruniId: 1,
        FULote: "99",
        FULoteNroDocumento: "DOC-1",
        FUCantidad: 50,
      },
      {
        FUId: 11,
        FUInvcaruniId: 1,
        FULote: "99",
        FULoteNroDocumento: "DOC-1",
        FUCantidad: 5,
      },
    ],
    [
      {
        FUOriginalItemId: 10,
        FUInvcaruniId: 1,
        FULote: "99",
        FULoteNroDocumento: "DOC-1",
        FUCantidad: 25,
      },
    ],
  );

  assert.equal(totals.get(10), 25);
  assert.equal(totals.get(11), 0);
});

test("sumFacturaReturnsByOriginalItemId falls back deterministically when origin is null", () => {
  const totals = sumFacturaReturnsByOriginalItemId(
    [
      {
        FUId: 10,
        FUInvcaruniId: 1,
        FULote: "99",
        FULoteNroDocumento: "DOC-1",
        FUCantidad: 50,
      },
      {
        FUId: 11,
        FUInvcaruniId: 1,
        FULote: "99",
        FULoteNroDocumento: "DOC-1",
        FUCantidad: 5,
      },
    ],
    [
      {
        FUOriginalItemId: null,
        FUInvcaruniId: 1,
        FULote: "99",
        FULoteNroDocumento: "DOC-1",
        FUCantidad: 53,
      },
    ],
  );

  assert.equal(totals.get(10), 50);
  assert.equal(totals.get(11), 3);
});
