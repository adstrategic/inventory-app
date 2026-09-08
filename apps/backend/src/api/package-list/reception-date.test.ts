import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateReceptionDate } from "./reception-date.js";

// The client sends the user's local midnight as an ISO instant; in a UTC-5
// timezone that lands at 05:00Z on the same calendar day, which is what these
// fixtures reproduce.
const localMidnight = (iso: string) => new Date(`${iso}T05:00:00.000Z`);

const septiembre = { mes: 9, ano: 26, label: "September 2026" };

const base = {
  purchaseOrderDate: localMidnight("2026-09-01"),
  periodo: septiembre,
  now: new Date("2026-09-05T14:30:00.000Z"),
};

describe("validateReceptionDate", () => {
  it("accepts a day inside the period, on or after the purchase order", () => {
    assert.equal(
      validateReceptionDate({
        ...base,
        receptionDate: localMidnight("2026-09-03"),
      }),
      null,
    );
  });

  it("accepts the purchase order's own day", () => {
    assert.equal(
      validateReceptionDate({
        ...base,
        receptionDate: localMidnight("2026-09-01"),
      }),
      null,
    );
  });

  it("accepts today", () => {
    assert.equal(
      validateReceptionDate({
        ...base,
        receptionDate: localMidnight("2026-09-05"),
      }),
      null,
    );
  });

  it("accepts today even when the local day is still behind the server's UTC day", () => {
    // 21:00 on Sep 5 in a UTC-5 zone is already Sep 6 in UTC. Comparing days,
    // not instants, keeps "today" selectable for the whole local day.
    assert.equal(
      validateReceptionDate({
        ...base,
        receptionDate: localMidnight("2026-09-05"),
        now: new Date("2026-09-06T02:00:00.000Z"),
      }),
      null,
    );
  });

  it("rejects a day after today", () => {
    const message = validateReceptionDate({
      ...base,
      receptionDate: localMidnight("2026-09-06"),
    });
    assert.match(String(message), /cannot be in the future/);
  });

  it("rejects a day before the purchase order", () => {
    const message = validateReceptionDate({
      ...base,
      receptionDate: localMidnight("2026-08-31"),
      purchaseOrderDate: localMidnight("2026-09-02"),
    });
    assert.match(String(message), /earlier than the purchase order date/);
  });

  it("rejects a day in a month the active period has already left behind", () => {
    // August is closed once the user is working in September, so a reception
    // dated in it must not create inventory.
    const message = validateReceptionDate({
      ...base,
      receptionDate: localMidnight("2026-08-20"),
      purchaseOrderDate: localMidnight("2026-08-01"),
    });
    assert.match(String(message), /must fall inside the active period/);
  });

  it("rejects a day in a month ahead of the active period", () => {
    const message = validateReceptionDate({
      ...base,
      receptionDate: localMidnight("2026-10-02"),
      now: new Date("2026-10-03T14:00:00.000Z"),
    });
    assert.match(String(message), /must fall inside the active period/);
  });

  it("reports the future before anything else, since it is the likelier slip", () => {
    const message = validateReceptionDate({
      ...base,
      receptionDate: localMidnight("2026-12-01"),
      purchaseOrderDate: localMidnight("2026-10-01"),
    });
    assert.match(String(message), /cannot be in the future/);
  });

  it("handles the last day of the period", () => {
    assert.equal(
      validateReceptionDate({
        ...base,
        receptionDate: localMidnight("2026-09-30"),
        now: new Date("2026-09-30T23:00:00.000Z"),
      }),
      null,
    );
  });

  it("handles a period that crosses a year boundary", () => {
    assert.equal(
      validateReceptionDate({
        receptionDate: localMidnight("2027-01-04"),
        purchaseOrderDate: localMidnight("2026-12-20"),
        periodo: { mes: 1, ano: 27, label: "January 2027" },
        now: new Date("2027-01-05T10:00:00.000Z"),
      }),
      null,
    );
  });
});
