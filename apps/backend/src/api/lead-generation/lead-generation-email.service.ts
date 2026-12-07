import { createElement } from "react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { render } from "@react-email/render";
import { envVars } from "../../core/envVars.js";
import { PresentationEmail } from "../../emails/PresentationEmail.js";
import {
  PriceListEmail,
  type PriceListItem,
} from "../../emails/PriceListEmail.js";
import { LOGO_CONTENT_ID } from "../../emails/shared.js";
import { BUSINESS_TZ, toDateStringInTimezone } from "../../utils/business-dates.js";
import { resend } from "../../utils/email.service.js";
import { listActiveLeadEmails } from "../leads/leads.service.js";

export type RenderedEmail = {
  subject: string;
  html: string;
  text: string;
};

export type LeadGenRecipientMode = "test" | "leads";

export type LeadGenRecipients = {
  mode: LeadGenRecipientMode;
  recipients: string[];
};

const PRESENTATION_SUBJECT =
  "CIMA Produce — Wholesale Tahiti Lime & Fresh Produce";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOGO_PATH = path.join(__dirname, "../../assets/logo-cima.png");

function getLogoAttachment() {
  const content = readFileSync(LOGO_PATH);
  return {
    filename: "logo-cima.png",
    content: content.toString("base64"),
    contentId: LOGO_CONTENT_ID,
  };
}

export function formatPriceListDateLabel(date: Date = new Date()): string {
  const weekday = date.toLocaleDateString("en-US", {
    timeZone: BUSINESS_TZ,
    weekday: "long",
  });
  const dayMonthYear = date.toLocaleDateString("en-GB", {
    timeZone: BUSINESS_TZ,
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return `${weekday}, ${dayMonthYear}`;
}

/** Optional test override. Empty / unset → real active leads. */
export function getLeadGenTestEmail(): string | null {
  const value = envVars.LEAD_GEN_TEST_EMAIL.trim();
  return value || null;
}

/**
 * Resolve who receives lead-gen emails for an org.
 * - LEAD_GEN_TEST_EMAIL set → single test address (dev)
 * - unset → active leads, de-duplicated by email (production)
 */
export async function resolveLeadGenRecipients(
  organizationId: string,
): Promise<LeadGenRecipients> {
  const testEmail = getLeadGenTestEmail();
  if (testEmail) {
    return { mode: "test", recipients: [testEmail] };
  }

  const recipients = await listActiveLeadEmails(organizationId);
  if (recipients.length === 0) {
    throw new Error("No active leads with email addresses to send to.");
  }
  return { mode: "leads", recipients };
}

export async function renderPresentationEmail(): Promise<RenderedEmail> {
  const element = createElement(PresentationEmail);
  const [html, text] = await Promise.all([
    render(element),
    render(element, { plainText: true }),
  ]);
  return {
    subject: PRESENTATION_SUBJECT,
    html,
    text,
  };
}

export async function renderPriceListEmail(options: {
  items: PriceListItem[];
  dateLabel?: string;
}): Promise<RenderedEmail> {
  const dateLabel = options.dateLabel ?? formatPriceListDateLabel();
  const element = createElement(PriceListEmail, {
    dateLabel,
    items: options.items,
  });
  const [html, text] = await Promise.all([
    render(element),
    render(element, { plainText: true }),
  ]);
  return {
    subject: `CIMA Produce — Price update, ${toDateStringInTimezone(new Date())}`,
    html,
    text,
  };
}

async function sendRenderedEmail(options: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<void> {
  const from = envVars.RESEND_FROM_EMAIL || process.env.RESEND_FROM_EMAIL;
  if (!from) {
    throw new Error("RESEND_FROM_EMAIL is required to send email");
  }

  const { error } = await resend.emails.send({
    from,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
    attachments: [getLogoAttachment()],
  });

  if (error) {
    throw new Error(
      `Failed to send email to ${options.to}: ${error.message ?? String(error)}`,
    );
  }
}

export async function sendPresentationEmail(options: {
  to: string | string[];
}): Promise<{ sent: number; errors: number }> {
  const recipients = Array.isArray(options.to) ? options.to : [options.to];
  const email = await renderPresentationEmail();
  let sent = 0;
  let errors = 0;

  for (const to of recipients) {
    try {
      await sendRenderedEmail({
        to,
        subject: email.subject,
        html: email.html,
        text: email.text,
      });
      sent += 1;
    } catch (err) {
      errors += 1;
      console.error(`[lead-gen] presentation send failed to=${to}:`, err);
    }
  }

  if (sent === 0 && recipients.length > 0) {
    throw new Error("Failed to send presentation email to any recipient.");
  }

  return { sent, errors };
}

export async function sendPriceListEmail(options: {
  to: string | string[];
  items: PriceListItem[];
  dateLabel?: string;
}): Promise<{ sent: number; errors: number }> {
  const recipients = Array.isArray(options.to) ? options.to : [options.to];
  const email = await renderPriceListEmail({
    items: options.items,
    dateLabel: options.dateLabel,
  });
  let sent = 0;
  let errors = 0;

  for (const to of recipients) {
    try {
      await sendRenderedEmail({
        to,
        subject: email.subject,
        html: email.html,
        text: email.text,
      });
      sent += 1;
    } catch (err) {
      errors += 1;
      console.error(`[lead-gen] price list send failed to=${to}:`, err);
    }
  }

  if (sent === 0 && recipients.length > 0) {
    throw new Error("Failed to send price list email to any recipient.");
  }

  return { sent, errors };
}
