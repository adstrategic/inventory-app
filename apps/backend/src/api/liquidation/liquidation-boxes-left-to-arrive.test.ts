import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computeBoxesLeftToArrive } from "./compute-boxes-left-to-arrive.js";

describe("computeBoxesLeftToArrive", () => {
  it("returns 0 when nothing was ordered", () => {
    assert.equal(computeBoxesLeftToArrive([], []), 0);
  });

  it("returns ordered amount when nothing has arrived", () => {
    assert.equal(
      computeBoxesLeftToArrive(
        [{ POUId: 1, POUCantidad: 100 }],
        [],
      ),
      100,
    );
  });

  it("returns remaining when partially arrived", () => {
    assert.equal(
      computeBoxesLeftToArrive(
        [{ POUId: 1, POUCantidad: 100 }],
        [
          {
            packageListU: [
              { PLUPurchaseOrderUId: 1, PLUCantidad: 40 },
            ],
          },
        ],
      ),
      60,
    );
  });

  it("returns 0 when fully received", () => {
    assert.equal(
      computeBoxesLeftToArrive(
        [{ POUId: 1, POUCantidad: 50 }],
        [
          {
            packageListU: [
              { PLUPurchaseOrderUId: 1, PLUCantidad: 50 },
            ],
          },
        ],
      ),
      0,
    );
  });

  it("returns 0 when over-received (does not go negative)", () => {
    assert.equal(
      computeBoxesLeftToArrive(
        [{ POUId: 1, POUCantidad: 50 }],
        [
          {
            packageListU: [
              { PLUPurchaseOrderUId: 1, PLUCantidad: 60 },
            ],
          },
        ],
      ),
      0,
    );
  });

  it("clamps after totaling across lines (over on one, short on another)", () => {
    // Line A: +2 over, Line B: 5 short → net 3 left to arrive
    assert.equal(
      computeBoxesLeftToArrive(
        [
          { POUId: 1, POUCantidad: 10 },
          { POUId: 2, POUCantidad: 10 },
        ],
        [
          {
            packageListU: [
              { PLUPurchaseOrderUId: 1, PLUCantidad: 12 },
              { PLUPurchaseOrderUId: 2, PLUCantidad: 5 },
            ],
          },
        ],
      ),
      3,
    );
  });

  it("ignores package-list lines not linked to a PO line", () => {
    assert.equal(
      computeBoxesLeftToArrive(
        [{ POUId: 1, POUCantidad: 20 }],
        [
          {
            packageListU: [
              { PLUPurchaseOrderUId: null, PLUCantidad: 20 },
              { PLUPurchaseOrderUId: 1, PLUCantidad: 5 },
            ],
          },
        ],
      ),
      15,
    );
  });

  it("sums arrivals across multiple package lists", () => {
    assert.equal(
      computeBoxesLeftToArrive(
        [{ POUId: 1, POUCantidad: 100 }],
        [
          {
            packageListU: [{ PLUPurchaseOrderUId: 1, PLUCantidad: 30 }],
          },
          {
            packageListU: [{ PLUPurchaseOrderUId: 1, PLUCantidad: 25 }],
          },
        ],
      ),
      45,
    );
  });
});
