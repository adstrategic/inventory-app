import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildPriceListHtml } from "./price-list-html.js";
import type { PriceListPdfPayload } from "./schema.js";

const sample: PriceListPdfPayload = {
  dateLabel: "Thursday, October 22, 2026",
  logoDataUrl: "data:image/png;base64,xx",
  items: [
    { name: "Tahiti Lime 175 Ct", price: "$18.00", quantity: 40 },
    { name: "Plantain Green", price: "$12.50 - $14.00", quantity: null },
  ],
};

describe("buildPriceListHtml", () => {
  it("renders the email design: date, items, CTA and footer", () => {
    const html = buildPriceListHtml(sample);
    assert.match(html, /Today&#39;s wholesale price update/);
    assert.match(html, /Thursday, October 22, 2026/);
    assert.match(html, /Fob Doral, Fl/);
    assert.match(html, /data:image\/png;base64,xx/);
    assert.match(html, /Tahiti Lime 175 Ct/);
    assert.match(html, /40 boxes\/pallets/);
    assert.match(html, /\$18\.00/);
    assert.match(html, /Plantain Green/);
    assert.match(html, /\$12\.50 - \$14\.00/);
    assert.match(html, /View full catalog/);
    assert.match(html, /https:\/\/www\.cimaproduceinc\.com\//);
    assert.match(html, /The CIMA team/);
    assert.match(html, /sales@cimaproduceinc\.com/);
    assert.match(html, /7850 Nw 25 St Suit 102, Doral FL 33122/);
  });

  it("omits the quantity line when quantity is missing or zero", () => {
    const html = buildPriceListHtml({
      ...sample,
      items: [{ name: "Onion Yellow", price: "$9.00", quantity: 0 }],
    });
    assert.match(html, /Onion Yellow/);
    assert.doesNotMatch(html, /boxes\/pallets/);
  });

  it("renders the empty message when there are no items", () => {
    const html = buildPriceListHtml({ ...sample, items: [] });
    assert.match(html, /No products listed for this update\./);
  });

  it("escapes HTML in free-text fields", () => {
    const html = buildPriceListHtml({
      ...sample,
      dateLabel: 'a & b < c',
      items: [
        { name: '<script>alert("x")</script>', price: "$1 <b>", quantity: 1 },
      ],
    });
    assert.doesNotMatch(html, /<script>/);
    assert.match(html, /&lt;script&gt;/);
    assert.match(html, /a &amp; b &lt; c/);
    assert.match(html, /\$1 &lt;b&gt;/);
  });

  it("does not embed a non-data-url logo", () => {
    const html = buildPriceListHtml({
      ...sample,
      logoDataUrl: "https://example.com/logo.png",
    });
    assert.doesNotMatch(html, /example\.com\/logo\.png/);
  });

  it("includes pagination rules so rows are never split across pages", () => {
    const html = buildPriceListHtml(sample);
    assert.match(html, /@page \{ size: Letter; margin: 40px 36px 48px; \}/);
    assert.match(html, /\.item \{[^}]*break-inside: avoid;/s);
    assert.match(html, /\.item \{[^}]*page-break-inside: avoid;/s);
    assert.match(html, /box-decoration-break: clone;/);
    assert.match(html, /\.intro \{[^}]*break-inside: avoid;/s);
    assert.match(html, /\.closing \{[^}]*break-inside: avoid;/s);
  });
});
