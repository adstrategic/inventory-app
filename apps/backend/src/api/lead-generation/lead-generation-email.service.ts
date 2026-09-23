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

export type RenderedEmail = {
  subject: string;
  html: string;
  text: string;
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

function formatPriceListDateLabel(date: Date = new Date()): string {
  return date.toLocaleDateString("en-US", {
    timeZone: BUSINESS_TZ,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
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

export async function sendPresentationEmail(options: {
  to: string;
}): Promise<void> {
  const email = await renderPresentationEmail();
  const from = envVars.RESEND_FROM_EMAIL || process.env.RESEND_FROM_EMAIL;
  if (!from) {
    throw new Error("RESEND_FROM_EMAIL is required to send presentation email");
  }

  const { error } = await resend.emails.send({
    from,
    to: options.to,
    subject: email.subject,
    html: email.html,
    text: email.text,
    attachments: [getLogoAttachment()],
  });

  if (error) {
    throw new Error(
      `Failed to send presentation email: ${error.message ?? String(error)}`,
    );
  }
}

export async function sendPriceListEmail(options: {
  to: string;
  items: PriceListItem[];
  dateLabel?: string;
}): Promise<void> {
  const email = await renderPriceListEmail({
    items: options.items,
    dateLabel: options.dateLabel,
  });
  const from = envVars.RESEND_FROM_EMAIL || process.env.RESEND_FROM_EMAIL;
  if (!from) {
    throw new Error("RESEND_FROM_EMAIL is required to send price list email");
  }

  const { error } = await resend.emails.send({
    from,
    to: options.to,
    subject: email.subject,
    html: email.html,
    text: email.text,
    attachments: [getLogoAttachment()],
  });

  if (error) {
    throw new Error(
      `Failed to send price list email: ${error.message ?? String(error)}`,
    );
  }
}

export function getLeadGenTestEmail(): string {
  return envVars.LEAD_GEN_TEST_EMAIL;
}
