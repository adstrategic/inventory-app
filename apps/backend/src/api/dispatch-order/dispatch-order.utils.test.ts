import test from "node:test";
import assert from "node:assert/strict";

import {
  applyReturnsToOriginalItems,
  calculateReturnedQuantityByOriginalRow,
  calculateRequestedTotalForLot,
  sumReturnsByOriginalItemId,
} from "./dispatch-order.utils.js";

test("applyReturnsToOriginalItems consumes returns sequentially for duplicate lot lines", () => {
  const adjusted = applyReturnsToOriginalItems(
    [
      {
        DOUInvcaruniId: 10,
        DOULote: "1",
        DOUNroDocumento: "A-1",
        DOUCantidad: 5,
        DOUVrBruto: 50,
        DOUVrNeto: 50,
      },
      {
        DOUInvcaruniId: 10,
        DOULote: "1",
        DOUNroDocumento: "A-1",
        DOUCantidad: 3,
        DOUVrBruto: 30,
        DOUVrNeto: 30,
      },
    ],
    [
      {
        DOUInvcaruniId: 10,
        DOULote: "1",
        DOUNroDocumento: "A-1",
        DOUCantidad: 6,
      },
    ],
  );

  assert.equal(adjusted[0]?.DOUCantidad, 0);
  assert.equal(adjusted[1]?.DOUCantidad, 2);
  assert.equal(adjusted[1]?.DOUVrBruto, 20);
  assert.equal(adjusted[1]?.DOUVrNeto, 20);
});

test("applyReturnsToOriginalItems keeps rows unchanged when there are no matching returns", () => {
  const adjusted = applyReturnsToOriginalItems(
    [
      {
        DOUInvcaruniId: 10,
        DOULote: "1",
        DOUNroDocumento: "A-1",
        DOUCantidad: 4,
        DOUVrBruto: 40,
        DOUVrNeto: 40,
      },
    ],
    [],
  );

  assert.equal(adjusted[0]?.DOUCantidad, 4);
  assert.equal(adjusted[0]?.DOUVrBruto, 40);
  assert.equal(adjusted[0]?.DOUVrNeto, 40);
});

test("calculateRequestedTotalForLot includes sibling duplicate rows", () => {
  const requestedTotal = calculateRequestedTotalForLot({
    existingItems: [
      {
        DOUId: 1,
        DOUInvcaruniId: 10,
        DOULote: "1",
        DOUNroDocumento: "A-1",
        DOUCantidad: 50,
      },
    ],
    invcaruniId: 10,
    lote: "1",
    nroDocumento: "A-1",
    requestedQuantity: 50,
  });

  assert.equal(requestedTotal, 100);
});

test("calculateRequestedTotalForLot excludes current row for updates", () => {
  const requestedTotal = calculateRequestedTotalForLot({
    existingItems: [
      {
        DOUId: 1,
        DOUInvcaruniId: 10,
        DOULote: "1",
        DOUNroDocumento: "A-1",
        DOUCantidad: 50,
      },
      {
        DOUId: 2,
        DOUInvcaruniId: 10,
        DOULote: "1",
        DOUNroDocumento: "A-1",
        DOUCantidad: 10,
      },
    ],
    invcaruniId: 10,
    lote: "1",
    nroDocumento: "A-1",
    requestedQuantity: 40,
    excludeItemId: 2,
  });

  assert.equal(requestedTotal, 90);
});

test("calculateRequestedTotalForLot ignores other lot or document", () => {
  const requestedTotal = calculateRequestedTotalForLot({
    existingItems: [
      {
        DOUId: 1,
        DOUInvcaruniId: 10,
        DOULote: "1",
        DOUNroDocumento: "A-1",
        DOUCantidad: 20,
      },
      {
        DOUId: 2,
        DOUInvcaruniId: 10,
        DOULote: "2",
        DOUNroDocumento: "A-1",
        DOUCantidad: 30,
      },
      {
        DOUId: 3,
        DOUInvcaruniId: 10,
        DOULote: "1",
        DOUNroDocumento: "B-1",
        DOUCantidad: 40,
      },
    ],
    invcaruniId: 10,
    lote: "1",
    nroDocumento: "A-1",
    requestedQuantity: 15,
  });

  assert.equal(requestedTotal, 35);
});

test("calculateReturnedQuantityByOriginalRow keeps duplicate-lot rows isolated", () => {
  const returnedByRow = calculateReturnedQuantityByOriginalRow(
    [
      {
        DOUId: 10,
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 50,
      },
      {
        DOUId: 11,
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 5,
      },
    ],
    [
      {
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 25,
      },
    ],
  );

  assert.equal(returnedByRow.get(10), 25);
  assert.equal(returnedByRow.get(11), 0);
});

test("calculateReturnedQuantityByOriginalRow spills excess to next duplicate row deterministically", () => {
  const returnedByRow = calculateReturnedQuantityByOriginalRow(
    [
      {
        DOUId: 10,
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 50,
      },
      {
        DOUId: 11,
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 5,
      },
    ],
    [
      {
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 53,
      },
    ],
  );

  assert.equal(returnedByRow.get(10), 50);
  assert.equal(returnedByRow.get(11), 3);
});

test("sumReturnsByOriginalItemId uses explicit origin link when present", () => {
  const totalsByRow = sumReturnsByOriginalItemId(
    [
      {
        DOUId: 10,
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 50,
      },
      {
        DOUId: 11,
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 5,
      },
    ],
    [
      {
        DOUOriginalItemId: 10,
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 25,
      },
    ],
  );

  assert.equal(totalsByRow.get(10), 25);
  assert.equal(totalsByRow.get(11), 0);
});

test("sumReturnsByOriginalItemId falls back to legacy allocation when origin link is null", () => {
  const totalsByRow = sumReturnsByOriginalItemId(
    [
      {
        DOUId: 10,
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 50,
      },
      {
        DOUId: 11,
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 5,
      },
    ],
    [
      {
        DOUOriginalItemId: null,
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 25,
      },
    ],
  );

  assert.equal(totalsByRow.get(10), 25);
  assert.equal(totalsByRow.get(11), 0);
});

test("sumReturnsByOriginalItemId supports mixed explicit and legacy return rows", () => {
  const totalsByRow = sumReturnsByOriginalItemId(
    [
      {
        DOUId: 10,
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 50,
      },
      {
        DOUId: 11,
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 5,
      },
    ],
    [
      {
        DOUOriginalItemId: 10,
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 20,
      },
      {
        DOUOriginalItemId: null,
        DOUInvcaruniId: 1,
        DOULote: "99",
        DOUNroDocumento: "DOC-1",
        DOUCantidad: 10,
      },
    ],
  );

  assert.equal(totalsByRow.get(10), 30);
  assert.equal(totalsByRow.get(11), 0);
});
