import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  BUSINESS_TZ,
  formatLongDate,
  INVOICE_DATE_ONLY_TZ,
} from "./business-dates.js";

describe("formatLongDate", () => {
  it("writes the month in words, then day and year", () => {
    assert.equal(
      formatLongDate("2026-12-08T12:00:00Z", BUSINESS_TZ),
      "December 8, 2026",
    );
  });

  it("keeps the calendar day of a date stored as UTC midnight", () => {
    assert.equal(
      formatLongDate(new Date("2026-12-08T00:00:00Z"), INVOICE_DATE_ONLY_TZ),
      "December 8, 2026",
    );
  });

  it("uses the server's local day when no timezone is given", () => {
    assert.equal(formatLongDate(new Date(2026, 8, 3)), "September 3, 2026");
  });
});
