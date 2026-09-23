import { envVars } from "../../core/envVars.js";
import { resend } from "../../utils/email.service.js";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildSubject(product: string, lot: string): string {
  return `CIMA Produce — Product Quality Report · ${product} · LOT ${lot}`;
}

function buildHtml(product: string, lot: string, date: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1b5e3b;">Product Quality Report</h2>
      <p>Please find attached the product quality report for:</p>
      <ul>
        <li><strong>Product:</strong> ${escapeHtml(product)}</li>
        <li><strong>LOT / PO:</strong> ${escapeHtml(lot)}</li>
        <li><strong>Date:</strong> ${escapeHtml(date)}</li>
      </ul>
      <p>Regards,<br>CIMA Produce Inc.</p>
    </div>
  `;
}

function buildText(product: string, lot: string, date: string): string {
  return `Product Quality Report\n\nProduct: ${product}\nLOT / PO: ${lot}\nDate: ${date}\n\nPlease find the report attached.\n\nRegards,\nCIMA Produce Inc.`;
}

function safeFilename(lot: string): string {
  const safe = lot.replace(/[^a-zA-Z0-9_-]/g, "-") || "report";
  return `product-quality-${safe}.pdf`;
}

export async function sendProductQualityEmail(options: {
  to: string[];
  product: string;
  lot: string;
  date: string;
  pdfBuffer: Buffer;
}): Promise<void> {
  const from = envVars.RESEND_FROM_EMAIL || process.env.RESEND_FROM_EMAIL;
  if (!from) {
    throw new Error(
      "RESEND_FROM_EMAIL is required to send product quality emails",
    );
  }

  const subject = buildSubject(options.product, options.lot);
  const html = buildHtml(options.product, options.lot, options.date);
  const text = buildText(options.product, options.lot, options.date);
  const attachment = {
    content: options.pdfBuffer.toString("base64"),
    filename: safeFilename(options.lot),
  };

  const results = await Promise.allSettled(
    options.to.map((email) =>
      resend.emails.send({
        from,
        to: email,
        subject,
        html,
        text,
        attachments: [attachment],
      }),
    ),
  );

  const failures = results.filter((r) => r.status === "rejected");
  if (failures.length === results.length) {
    const first = failures[0] as PromiseRejectedResult;
    throw new Error(
      first.reason instanceof Error
        ? first.reason.message
        : "Failed to send product quality email",
    );
  }

  // Also surface Resend API errors returned in the fulfilled payload
  for (const result of results) {
    if (result.status === "fulfilled") {
      const value = result.value as { error?: { message?: string } | null };
      if (value?.error) {
        throw new Error(
          `Failed to send product quality email: ${value.error.message ?? String(value.error)}`,
        );
      }
    }
  }
}
