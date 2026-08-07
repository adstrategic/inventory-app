import assert from "node:assert/strict";
import { describe, it } from "node:test";

/** Mirrors calcularCostoPromedio in movkar.service.ts */
const calcularCostoPromedio = (
  valorEntradas: number,
  valorSalidas: number,
  existenciaCosteada: number,
): number =>
  existenciaCosteada > 0
    ? Math.round(((valorEntradas - valorSalidas) / existenciaCosteada) * 100) / 100
    : 0;

const round2 = (n: number): number => Math.round(n * 100) / 100;

type ReplayMov = {
  /** 1 = entry, 2 = exit, "variance" = value-only correction (CostVariance). */
  tipo: 1 | 2 | "variance";
  qty: number;
  /** Entry purchase/return unit cost; ignored for exits. */
  unitCost?: number;
  uncostedEntry?: boolean;
  /** Exit drawn from a still-uncosted lot. */
  fromUncostedLot?: boolean;
  /** Variance only: the share that reaches inventory (CVValorInventario). */
  valorInventario?: number;
};

/**
 * Pure chronological replay of the costed pool (mirrors recomputarCostosPeriodo).
 * Returns per-movement COGS/avg snapshots and the final average.
 */
function replayPeriod(
  movements: ReplayMov[],
  opening: { units: number; avgCost: number } = { units: 0, avgCost: 0 },
): {
  snapshots: number[];
  finalAvg: number;
  periodoValorEntradas: number;
  periodoValorSalidas: number;
  periodoValorAjustes: number;
} {
  let existenciaCosteada = opening.units;
  let valorCosteado = opening.units * opening.avgCost;
  let periodoValorEntradas = 0;
  let periodoValorSalidas = 0;
  let periodoValorAjustes = 0;
  let lastAvg = opening.avgCost;
  const snapshots: number[] = [];

  for (const mov of movements) {
    if (mov.tipo === "variance") {
      // Value moves, units never do. Only the inventory share is applied —
      // the rest belongs to goods sold in a period that cannot be re-costed.
      const valorInventario = mov.valorInventario ?? 0;
      valorCosteado += valorInventario;
      periodoValorAjustes += valorInventario;
      if (existenciaCosteada > 0) {
        lastAvg = round2(valorCosteado / existenciaCosteada);
      }
      snapshots.push(
        existenciaCosteada > 0
          ? round2(valorCosteado / existenciaCosteada)
          : 0,
      );
      continue;
    }

    if (mov.tipo === 1) {
      if (mov.uncostedEntry) {
        snapshots.push(0);
        continue;
      }
      const unit = mov.unitCost ?? 0;
      valorCosteado += mov.qty * unit;
      existenciaCosteada += mov.qty;
      periodoValorEntradas += mov.qty * unit;
      const avg =
        existenciaCosteada > 0
          ? Math.round((valorCosteado / existenciaCosteada) * 100) / 100
          : 0;
      if (existenciaCosteada > 0) lastAvg = avg;
      snapshots.push(avg);
    } else {
      const avgExit = mov.fromUncostedLot
        ? 0
        : existenciaCosteada > 0
          ? Math.round((valorCosteado / existenciaCosteada) * 100) / 100
          : 0;
      if (!mov.fromUncostedLot) {
        if (avgExit > 0) lastAvg = avgExit;
        valorCosteado -= mov.qty * avgExit;
        existenciaCosteada = Math.max(0, existenciaCosteada - mov.qty);
        periodoValorSalidas += mov.qty * avgExit;
      }
      snapshots.push(avgExit);
    }
  }

  // Selling out leaves the average undefined, not zero: keep the last one the
  // walk produced (mirrors recomputarCostosPeriodo's final write).
  const finalAvg =
    existenciaCosteada > 0
      ? Math.round((valorCosteado / existenciaCosteada) * 100) / 100
      : lastAvg;

  return {
    snapshots,
    finalAvg,
    periodoValorEntradas,
    periodoValorSalidas,
    periodoValorAjustes,
  };
}

describe("costed-average inventory math", () => {
  it("recosting one lot excludes other uncosted on-hand from the denominator", () => {
    const valorEntradas = 1250 * 17;
    const existenciaCosteada = 1250;
    assert.equal(calcularCostoPromedio(valorEntradas, 0, existenciaCosteada), 17);

    const valorEntradasP1 = 1020 * 21;
    const existenciaCosteadaP1 = 1020;
    assert.equal(
      calcularCostoPromedio(valorEntradasP1, 0, existenciaCosteadaP1),
      21,
    );
  });

  it("old bug: dividing by total physical existence collapses the average", () => {
    const valorEntradas = 1020 * 21;
    const existenciaTotalConUncosted = 3020;
    assert.equal(
      calcularCostoPromedio(valorEntradas, 0, existenciaTotalConUncosted),
      7.09,
    );
  });

  it("sales from uncosted lots do not change the costed average", () => {
    const result = replayPeriod([
      { tipo: 1, qty: 1020, unitCost: 21 },
      { tipo: 1, qty: 1000, uncostedEntry: true },
      { tipo: 1, qty: 1000, uncostedEntry: true },
      { tipo: 2, qty: 800, fromUncostedLot: true },
    ]);
    assert.equal(result.finalAvg, 21);
    assert.equal(result.snapshots[3], 0);
  });
});

describe("chronological period replay", () => {
  it("1st/5th/9th out-of-order costing matches all-known-from-start result", () => {
    // Final state once all three invoices are known (costs 10, 20, 30)
    const allKnown = replayPeriod([
      { tipo: 1, qty: 100, unitCost: 10 }, // 1st
      { tipo: 1, qty: 100, unitCost: 20 }, // 5th
      { tipo: 2, qty: 50 }, // 7th sale
      { tipo: 1, qty: 100, unitCost: 30 }, // 9th
    ]);
    assert.equal(allKnown.snapshots[0], 10);
    assert.equal(allKnown.snapshots[1], 15);
    assert.equal(allKnown.snapshots[2], 15); // sale COGS
    assert.equal(allKnown.snapshots[3], 21);
    assert.equal(allKnown.finalAvg, 21);

    // Arrival order: cost 9th first, then 1st, then 5th — each is a fresh replay
    // with whatever costs are known so far.
    const only9th = replayPeriod([
      { tipo: 1, qty: 100, uncostedEntry: true },
      { tipo: 1, qty: 100, uncostedEntry: true },
      { tipo: 2, qty: 50, fromUncostedLot: true },
      { tipo: 1, qty: 100, unitCost: 30 },
    ]);
    assert.equal(only9th.finalAvg, 30);

    const ninthAndFirst = replayPeriod([
      { tipo: 1, qty: 100, unitCost: 10 },
      { tipo: 1, qty: 100, uncostedEntry: true },
      { tipo: 2, qty: 50 }, // sale from costed pool (1st)
      { tipo: 1, qty: 100, unitCost: 30 },
    ]);
    // After 1st@10: avg 10; sale 50 @ 10; then 9th@30 -> (500-500+3000)/(50+100) wait:
    // after entry 100@10: pool=1000, units=100
    // sale 50: COGS=10, pool=500, units=50
    // entry 100@30: pool=3500, units=150, avg=23.33
    assert.equal(ninthAndFirst.snapshots[2], 10);
    assert.equal(ninthAndFirst.finalAvg, 23.33);

    const allThree = replayPeriod([
      { tipo: 1, qty: 100, unitCost: 10 },
      { tipo: 1, qty: 100, unitCost: 20 },
      { tipo: 2, qty: 50 },
      { tipo: 1, qty: 100, unitCost: 30 },
    ]);
    assert.deepEqual(allThree.snapshots, allKnown.snapshots);
    assert.equal(allThree.finalAvg, allKnown.finalAvg);
  });

  it("interleaved entry/exit uses running average at each exit", () => {
    const result = replayPeriod([
      { tipo: 1, qty: 100, unitCost: 10 },
      { tipo: 2, qty: 40 },
      { tipo: 1, qty: 100, unitCost: 20 },
      { tipo: 2, qty: 30 },
    ]);
    // after 100@10: avg 10; exit 40 @ 10; pool 600/60=10
    // entry 100@20: pool 2600/160=16.25; exit 30 @ 16.25
    assert.equal(result.snapshots[1], 10);
    assert.equal(result.snapshots[2], 16.25);
    assert.equal(result.snapshots[3], 16.25);
    assert.equal(result.finalAvg, 16.25);
  });

  it("deferred uncosted-lot sales stay at 0 until that lot is costed", () => {
    const before = replayPeriod([
      { tipo: 1, qty: 100, unitCost: 10 },
      { tipo: 1, qty: 100, uncostedEntry: true },
      { tipo: 2, qty: 40, fromUncostedLot: true },
    ]);
    assert.equal(before.snapshots[2], 0);
    assert.equal(before.finalAvg, 10);
    assert.equal(before.periodoValorSalidas, 0);

    const after = replayPeriod([
      { tipo: 1, qty: 100, unitCost: 10 },
      { tipo: 1, qty: 100, unitCost: 20 },
      { tipo: 2, qty: 40 }, // now from the formerly-uncosted lot, treated as costed
    ]);
    // avg after both entries = 15; exit @ 15
    assert.equal(after.snapshots[2], 15);
    assert.equal(after.periodoValorSalidas, 40 * 15);
    assert.equal(after.finalAvg, 15);
  });

  it("full sale from latest uncosted lot stays deferred when a middle lot is costed", () => {
    // Jul 1 uncosted, Jul 8 costed @18, Jul 15 uncosted then fully sold — exit must stay 0
    // and avg must remain 18 (not collapse to 0 from charging the exit).
    const result = replayPeriod([
      { tipo: 1, qty: 1500, uncostedEntry: true },
      { tipo: 1, qty: 500, unitCost: 18 },
      { tipo: 1, qty: 1000, uncostedEntry: true },
      { tipo: 2, qty: 1000, fromUncostedLot: true }, // sold out; lot still uncosted
    ]);
    assert.equal(result.snapshots[3], 0);
    assert.equal(result.periodoValorSalidas, 0);
    assert.equal(result.finalAvg, 18);
    assert.equal(result.periodoValorEntradas, 9000);
  });

  it("opening-balance seed is included in the running average", () => {
    // Opening 100 @ 10, then entry 100 @ 20 => avg 15
    const result = replayPeriod(
      [{ tipo: 1, qty: 100, unitCost: 20 }],
      { units: 100, avgCost: 10 },
    );
    assert.equal(result.snapshots[0], 15);
    assert.equal(result.finalAvg, 15);
    // Period valor entradas only counts period entries, not opening
    assert.equal(result.periodoValorEntradas, 2000);
  });

  it("first month with zero opening seeds at 0/0", () => {
    const result = replayPeriod(
      [
        { tipo: 1, qty: 1020, unitCost: 21 },
        { tipo: 1, qty: 1000, uncostedEntry: true },
      ],
      { units: 0, avgCost: 0 },
    );
    assert.equal(result.finalAvg, 21);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Package-list costing and late-invoice variance
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Mirrors the split computed in registrarPayableInvoiceFromPackageLists.
 * The share of the difference belonging to units still on hand is capitalised;
 * the rest is recorded as variance because the sale it belongs to sits in a
 * period that can no longer be re-costed.
 */
function splitVariance(
  cantidadRecibida: number,
  enMano: number,
  deltaTotal: number,
): { valorInventario: number; valorGasto: number } {
  const enManoCosteable = Math.min(Math.max(enMano, 0), cantidadRecibida);
  const valorInventario =
    cantidadRecibida > 0
      ? round2((deltaTotal * enManoCosteable) / cantidadRecibida)
      : 0;
  return { valorInventario, valorGasto: round2(deltaTotal - valorInventario) };
}

/** Mirrors the branch selection in registrarPayableInvoiceFromPackageLists. */
function chooseCostingBranch(
  entry: { mes: number; ano: number },
  active: { mes: number; ano: number },
  deltaTotal: number,
): "none" | "replay" | "variance" | "reject" {
  if (deltaTotal === 0) return "none";
  const index = (p: { mes: number; ano: number }) => p.ano * 12 + (p.mes - 1);
  if (index(entry) === index(active)) return "replay";
  if (index(entry) < index(active)) return "variance";
  return "reject";
}

describe("package-list reception costing", () => {
  it("reception at the PO price moves the average immediately", () => {
    // The old behaviour entered stock at zero and left the average alone.
    const result = replayPeriod([{ tipo: 1, qty: 100, unitCost: 10 }]);
    assert.equal(result.snapshots[0], 10);
    assert.equal(result.finalAvg, 10);
    assert.equal(result.periodoValorEntradas, 1000);
  });

  it("sales before the invoice arrives are costed, not free", () => {
    const result = replayPeriod([
      { tipo: 1, qty: 100, unitCost: 10 },
      { tipo: 2, qty: 40 },
    ]);
    assert.equal(result.snapshots[1], 10); // was 0 under zero-cost receptions
    assert.equal(result.periodoValorSalidas, 400);
  });

  it("a same-period invoice at a different price replays exactly", () => {
    // Received at 10, sold 40, invoice says 12: the whole month is rewritten as
    // if 12 had been known from the start, so the sale's COGS is corrected too.
    const asReceived = replayPeriod([
      { tipo: 1, qty: 100, unitCost: 10 },
      { tipo: 2, qty: 40 },
    ]);
    assert.equal(asReceived.snapshots[1], 10);

    const afterInvoice = replayPeriod([
      { tipo: 1, qty: 100, unitCost: 12 },
      { tipo: 2, qty: 40 },
    ]);
    assert.equal(afterInvoice.snapshots[1], 12); // COGS corrected 400 -> 480
    assert.equal(afterInvoice.periodoValorSalidas, 480);
    assert.equal(afterInvoice.finalAvg, 12);
  });
});

describe("late-invoice variance", () => {
  // The scenario the refactor exists for: received 100 @ 10 in January, 40 sold
  // in January, January closed, invoice arrives in February at 12.
  const RECIBIDO = 100;
  const DELTA_TOTAL = RECIBIDO * (12 - 10); // 200

  const enero = replayPeriod([
    { tipo: 1, qty: RECIBIDO, unitCost: 10 },
    { tipo: 2, qty: 40 },
  ]);

  it("January closes at the price the goods were received at", () => {
    assert.equal(enero.finalAvg, 10);
    assert.equal(enero.periodoValorSalidas, 400);
  });

  it("February absorbs only the share still in stock", () => {
    const { valorInventario, valorGasto } = splitVariance(
      RECIBIDO,
      60,
      DELTA_TOTAL,
    );
    assert.equal(valorInventario, 120);
    assert.equal(valorGasto, 80);

    const febrero = replayPeriod(
      [{ tipo: "variance", qty: 0, valorInventario }],
      { units: 60, avgCost: enero.finalAvg },
    );
    // The 60 remaining units really did cost 12 each.
    assert.equal(febrero.finalAvg, 12);
    // Reported apart from inputs: no goods arrived in February.
    assert.equal(febrero.periodoValorEntradas, 0);
    assert.equal(febrero.periodoValorAjustes, 120);
  });

  it("applying the FULL delta instead would overstate the average", () => {
    // Guards against reverting to the unsplit variance: the $80 belonging to
    // the 40 units already sold would be loaded onto the 60 that remain.
    const febrero = replayPeriod(
      [{ tipo: "variance", qty: 0, valorInventario: DELTA_TOTAL }],
      { units: 60, avgCost: 10 },
    );
    assert.equal(febrero.finalAvg, 13.33);
    assert.notEqual(febrero.finalAvg, 12);
  });

  it("nothing sold: the split degenerates to the full difference", () => {
    const { valorInventario, valorGasto } = splitVariance(
      RECIBIDO,
      RECIBIDO,
      DELTA_TOTAL,
    );
    assert.equal(valorInventario, DELTA_TOTAL);
    assert.equal(valorGasto, 0);

    const febrero = replayPeriod(
      [{ tipo: "variance", qty: 0, valorInventario }],
      { units: 100, avgCost: 10 },
    );
    assert.equal(febrero.finalAvg, 12);
  });

  it("stock fully depleted: nothing reaches inventory, all recorded as variance", () => {
    const { valorInventario, valorGasto } = splitVariance(
      RECIBIDO,
      0,
      DELTA_TOTAL,
    );
    assert.equal(valorInventario, 0);
    assert.equal(valorGasto, DELTA_TOTAL);

    // With no units left, the average has nothing to absorb — and must not be
    // disturbed by value that belongs to goods already gone.
    const febrero = replayPeriod(
      [{ tipo: "variance", qty: 0, valorInventario }],
      { units: 0, avgCost: 0 },
    );
    assert.equal(febrero.finalAvg, 0);
    assert.equal(febrero.periodoValorEntradas, 0);
    assert.equal(febrero.periodoValorAjustes, 0);
  });

  it("a cheaper invoice moves the average down by the on-hand share", () => {
    const deltaNegativo = RECIBIDO * (8 - 10); // -200
    const { valorInventario, valorGasto } = splitVariance(
      RECIBIDO,
      60,
      deltaNegativo,
    );
    assert.equal(valorInventario, -120);
    assert.equal(valorGasto, -80);

    const febrero = replayPeriod(
      [{ tipo: "variance", qty: 0, valorInventario }],
      { units: 60, avgCost: 10 },
    );
    assert.equal(febrero.finalAvg, 8);
  });

  it("variances applied twice would double-count — hence one row per invoice line", () => {
    // Why CVPayableInvoiceUId is unique and the split is persisted, not derived.
    const { valorInventario } = splitVariance(RECIBIDO, 60, DELTA_TOTAL);
    const once = replayPeriod(
      [{ tipo: "variance", qty: 0, valorInventario }],
      { units: 60, avgCost: 10 },
    );
    const twice = replayPeriod(
      [
        { tipo: "variance", qty: 0, valorInventario },
        { tipo: "variance", qty: 0, valorInventario },
      ],
      { units: 60, avgCost: 10 },
    );
    assert.equal(once.finalAvg, 12);
    assert.equal(twice.finalAvg, 14);
  });
});

describe("costing branch selection", () => {
  const active = { mes: 2, ano: 26 };

  it("matching price does no cost work at all", () => {
    assert.equal(chooseCostingBranch({ mes: 2, ano: 26 }, active, 0), "none");
    assert.equal(chooseCostingBranch({ mes: 1, ano: 26 }, active, 0), "none");
  });

  it("same period replays, earlier period raises a variance", () => {
    assert.equal(
      chooseCostingBranch({ mes: 2, ano: 26 }, active, 200),
      "replay",
    );
    assert.equal(
      chooseCostingBranch({ mes: 1, ano: 26 }, active, 200),
      "variance",
    );
    // Across a year boundary.
    assert.equal(
      chooseCostingBranch({ mes: 12, ano: 25 }, active, 200),
      "variance",
    );
  });

  it("a reception ahead of the active period is rejected", () => {
    // Reached by rolling the active period backwards; writing a variance behind
    // the reception would corrupt a period that is already reported.
    assert.equal(
      chooseCostingBranch({ mes: 3, ano: 26 }, active, 200),
      "reject",
    );
  });
});

describe("selling out does not zero the unit cost", () => {
  it("keeps the last average when the period ends with no stock", () => {
    // The reported scenario: everything received is dispatched, and an invoice
    // price difference triggers a replay. Before the fix the replay wrote 0.
    const result = replayPeriod([
      { tipo: 1, qty: 300, unitCost: 17 },
      { tipo: 2, qty: 300 },
      { tipo: 1, qty: 780, unitCost: 19 },
      { tipo: 2, qty: 780 },
    ]);

    assert.equal(result.snapshots[1], 17); // COGS on the first sale
    assert.equal(result.snapshots[3], 19); // COGS on the second
    assert.equal(result.periodoValorEntradas, 300 * 17 + 780 * 19);
    assert.equal(result.periodoValorSalidas, 300 * 17 + 780 * 19);

    // Zero units, zero pool — but the unit cost survives.
    assert.equal(result.finalAvg, 19);
    assert.notEqual(result.finalAvg, 0);
  });

  it("a product whose invoice matched keeps the same value, replay or not", () => {
    // The other half of the report: product 17 was never replayed and kept
    // 18.00. A replayed product in the same situation must agree.
    const result = replayPeriod([
      { tipo: 1, qty: 400, unitCost: 18 },
      { tipo: 2, qty: 400 },
      { tipo: 1, qty: 1610, unitCost: 18 },
      { tipo: 2, qty: 1610 },
    ]);
    assert.equal(result.finalAvg, 18);
  });

  it("an exit from an uncosted lot does not drag the average to zero", () => {
    const result = replayPeriod([
      { tipo: 1, qty: 100, unitCost: 21 },
      { tipo: 2, qty: 100 },
      { tipo: 1, qty: 50, uncostedEntry: true },
      { tipo: 2, qty: 50, fromUncostedLot: true },
    ]);
    assert.equal(result.finalAvg, 21);
  });
});
