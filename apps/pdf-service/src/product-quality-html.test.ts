import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildProductQualityHtml } from "./product-quality-html.js";
import type { ProductQualityPdfPayload } from "./schema.js";

const sample: ProductQualityPdfPayload = {
  arrivalTime: "4:15 p.m.",
  buyer: "Casa Norte",
  buyerContacted: "No",
  date: "2026-08-28",
  lot: "127308",
  notes: "Pocas piezas con scars.",
  photos: ["data:image/jpeg;base64,xx"],
  product: "Lime Persian 175 Ct Box",
  quality: "Algunas piezas con problemas",
  quantity: "0",
  repackAuthorized: "No",
  responsable: "Jordi",
  returnMade: "No",
  returnNumber: "0",
  returnValue: "No",
  reviewedBoxes: "13",
  totalBoxes: "70",
  vendor: "Grupo Origen",
};

describe("buildProductQualityHtml", () => {
  it("renders report fields and formats the date", () => {
    const html = buildProductQualityHtml(sample);
    assert.match(html, /QUALITY REPORT/);
    assert.match(html, /August 28, 2026/);
    assert.match(html, /Lime Persian 175 Ct Box/);
    assert.match(html, /127308/);
    assert.match(html, /Jordi/);
    assert.match(html, /Pocas piezas con scars/);
    assert.match(html, /data:image\/jpeg;base64,xx/);
    assert.match(html, /QUALITY CHECKLIST/);
    assert.match(html, /Total Bxs: 70/);
    assert.match(html, /Revisadas: 13/);
    assert.match(html, /Vendor/);
    assert.match(html, /Grupo Origen/);
    assert.match(html, /Buyer/);
    assert.match(html, /Casa Norte/);
    assert.doesNotMatch(html, /Total Bxs: 70 · Revisadas/);
  });

  it("escapes HTML in free-text fields", () => {
    const html = buildProductQualityHtml({
      ...sample,
      product: '<script>alert("x")</script>',
      notes: "a & b < c",
    });
    assert.doesNotMatch(html, /<script>/);
    assert.match(html, /&lt;script&gt;/);
    assert.match(html, /a &amp; b &lt; c/);
  });
});
