import type { PriceListPdfPayload } from "./schema.js";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isSafeDataUrl(value: string): boolean {
  return value.startsWith("data:image/");
}

export function buildPriceListHtml(payload: PriceListPdfPayload): string {
  const logo = isSafeDataUrl(payload.logoDataUrl)
    ? `<img class="logo" src="${payload.logoDataUrl}" alt="CIMA Produce Inc." />`
    : "";

  const items =
    payload.items.length === 0
      ? `<p class="empty">No products listed for this update.</p>`
      : payload.items
          .map((item) => {
            const quantity =
              item.quantity != null && item.quantity > 0
                ? `<span class="item-quantity">${escapeHtml(String(item.quantity))} boxes/pallets</span>`
                : "";
            return `
      <div class="item">
        <div class="item-main">
          <span class="item-name">${escapeHtml(item.name)}</span>
          ${quantity}
        </div>
        <div class="item-price">${escapeHtml(item.price)}</div>
      </div>`;
          })
          .join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <style>
      @page { size: Letter; margin: 40px 36px 48px; }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        padding: 0;
        background-color: #f9fafb;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        color: #111827;
      }
      .card {
        background-color: #ffffff;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        margin: 0 auto;
        max-width: 560px;
        padding: 32px 28px;
        -webkit-box-decoration-break: clone;
        box-decoration-break: clone;
      }
      .intro {
        break-inside: avoid;
        page-break-inside: avoid;
      }
      .logo {
        display: block;
        width: 140px;
        height: auto;
        max-width: 140px;
        margin-bottom: 24px;
      }
      h1 {
        color: #111827;
        font-size: 24px;
        font-weight: 500;
        line-height: 1.3;
        margin: 0 0 16px;
      }
      .text {
        color: #6b7280;
        font-size: 14px;
        line-height: 1.6;
        margin: 0 0 12px;
      }
      .items {
        border-top: 1px solid #e5e7eb;
        border-bottom: 1px solid #e5e7eb;
        margin: 20px 0;
      }
      .item {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 12px 0;
        border-bottom: 1px solid #e5e7eb;
        break-inside: avoid;
        page-break-inside: avoid;
      }
      .item:last-child {
        border-bottom: none;
      }
      .item-main {
        flex: 1 1 auto;
        min-width: 0;
      }
      .item-name {
        display: block;
        color: #111827;
        font-size: 14px;
        line-height: 1.4;
        overflow-wrap: break-word;
      }
      .item-quantity {
        display: block;
        color: #6b7280;
        font-size: 12px;
        line-height: 1.4;
        margin-top: 2px;
      }
      .item-price {
        flex: 0 0 120px;
        width: 120px;
        text-align: right;
        color: #2c854d;
        font-size: 13px;
        font-weight: 700;
        line-height: 1.4;
        overflow-wrap: break-word;
      }
      .empty {
        color: #6b7280;
        font-size: 13px;
        margin: 16px 0;
      }
      .closing {
        break-inside: avoid;
        page-break-inside: avoid;
      }
      .closing .text {
        margin-bottom: 4px;
      }
      .cta-wrap {
        margin-top: 24px;
      }
      .cta {
        display: inline-block;
        background-color: #2c854d;
        color: #ffffff;
        padding: 12px 20px;
        border-radius: 6px;
        text-decoration: none;
        font-size: 14px;
        font-weight: 600;
      }
      .footer {
        margin-top: 32px;
        border-top: 1px solid #e5e7eb;
        padding-top: 20px;
      }
      .footer-signoff {
        margin: 0;
        font-size: 14px;
        color: #6b7280;
        line-height: 1.5;
      }
      .footer-signoff strong {
        color: #111827;
      }
      .footer-contact {
        margin: 16px 0 0;
        font-size: 12px;
        color: #6b7280;
        line-height: 1.6;
      }
      .footer a {
        color: #2c854d;
        text-decoration: none;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="intro">
        ${logo}
        <h1>Today&#39;s wholesale price update</h1>
        <p class="text">Hello,</p>
        <p class="text">Here are today&#39;s reference prices for our available produce (${escapeHtml(payload.dateLabel)}). Prices are for wholesale and may vary by volume, size, and destination — contact us for a firm quote.</p>
        <p class="text">Fob Doral, Fl</p>
      </div>

      <div class="items">${items}
      </div>

      <div class="closing">
        <p class="text">Ready to order or need a custom quote? We are available — reply to this email or call us.</p>
        <div class="cta-wrap">
          <a class="cta" href="https://www.cimaproduceinc.com/">View full catalog</a>
        </div>
        <div class="footer">
          <p class="footer-signoff">Best regards,<br /><strong>The CIMA team</strong></p>
          <p class="footer-contact">
            CIMA Produce Inc.<br />
            7850 Nw 25 St Suit 102, Doral FL 33122<br />
            <a href="mailto:sales@cimaproduceinc.com">sales@cimaproduceinc.com</a> · <a href="tel:+17866413347">+1 786 641 3347</a><br />
            <a href="https://www.cimaproduceinc.com/">cimaproduceinc.com</a>
          </p>
        </div>
      </div>
    </div>
  </body>
</html>`;
}
