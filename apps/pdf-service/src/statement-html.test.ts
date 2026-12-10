import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { StatementPdfPayload } from "./schema.js";
import { buildStatementHtml } from "./statement-html.js";

const sample: StatementPdfPayload = {
  clientName: "Client",
  company: {
    address: "123 Main",
    dumsNo: "1",
    email: "a@b.com",
    logoDataUrl: "data:image/png;base64,xx",
    name: "CIMA",
    pacaNo: "2",
    phone: "555",
  },
  rows: [
    {
      amount: 100,
      dueDate: "October 28, 2026",
      invoiceNumber: "42",
      isPastDue: false,
      issueDate: "September 28, 2026",
    },
  ],
  statementDate: "December 8, 2026",
  total: 100,
};

describe("buildStatementHtml", () => {
  it("prints every date as received from the backend", () => {
    const html = buildStatementHtml(sample);
    assert.match(html, /October 28, 2026/);
    assert.match(html, /September 28, 2026/);
    assert.match(html, /December 8, 2026/);
  });
});
