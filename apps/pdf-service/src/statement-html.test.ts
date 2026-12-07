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
      dueDate: "28-10-2026",
      invoiceNumber: "42",
      isPastDue: false,
      issueDate: "2026-09-28",
    },
  ],
  statementDate: "03-09-2026",
  total: 100,
};

describe("buildStatementHtml", () => {
  it("prints every date as dd/mm/yyyy", () => {
    const html = buildStatementHtml(sample);
    assert.match(html, /28\/10\/2026/);
    assert.match(html, /28\/09\/2026/);
    assert.match(html, /03\/09\/2026/);
  });
});
