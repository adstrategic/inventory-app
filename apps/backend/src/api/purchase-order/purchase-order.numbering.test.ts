import test from "node:test";
import assert from "node:assert/strict";

import { nextSecondaryNumber } from "./purchase-order.numbering.js";

test("the first secondary of 1389 is 13891", () => {
  assert.equal(nextSecondaryNumber(1389, []), 13891);
});

test("secondaries count up after the last one", () => {
  assert.equal(nextSecondaryNumber(1389, [13891, 13892]), 13893);
});

test("the tenth and eleventh secondaries are 138910 and 138911", () => {
  const nine = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => Number(`1389${k}`));
  assert.equal(nextSecondaryNumber(1389, nine), 138910);
  assert.equal(nextSecondaryNumber(1389, [...nine, 138910]), 138911);
});

test("a gap left by a deleted draft is not reused below the last number", () => {
  assert.equal(nextSecondaryNumber(1389, [13891, 13893]), 13894);
});

test("numbers that do not follow the parent are ignored", () => {
  // Legacy secondaries numbered on the MAIN consecutive.
  assert.equal(nextSecondaryNumber(1365, [1390]), 13651);
});
