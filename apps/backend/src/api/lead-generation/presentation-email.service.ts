import { prisma } from "../../core/db.js";
import {
  BUSINESS_TZ,
  isMondayInBusinessTz,
  toDateStringInTimezone,
} from "../../utils/business-dates.js";
import {
  createEmailSendLog,
  hasEmailSendLog,
} from "../factura/business-email-send-log.service.js";
import {
  resolveLeadGenRecipients,
  sendPresentationEmail,
  type LeadGenRecipientMode,
} from "./lead-generation-email.service.js";

export function presentationEmailScopeKey(calendarDateStr: string): string {
  return `presentation_email:${calendarDateStr}`;
}

export function parsePresentationEmailDryRun(): boolean {
  const v = (process.env.LEAD_GEN_PRESENTATION_DRY_RUN ?? "")
    .trim()
    .toLowerCase();
  return ["true", "1", "yes"].includes(v);
}

export interface PresentationEmailRunOptions {
  /** When true, bypasses the Monday calendar gate. */
  forceSend?: boolean;
  /**
   * Force a single recipient (e.g. --test-email=...).
   * When omitted, uses LEAD_GEN_TEST_EMAIL if set, otherwise active leads.
   */
  toEmail?: string;
}

export interface PresentationEmailRunStats {
  dryRun: boolean;
  skippedNotMonday: boolean;
  sent: number;
  skippedAlreadySent: number;
  errors: number;
  mode: LeadGenRecipientMode | "override";
  recipientCount: number;
  recipients: string[];
}

export async function runPresentationEmails(
  options: PresentationEmailRunOptions = {},
): Promise<PresentationEmailRunStats> {
  const forceSend = options.forceSend ?? false;
  const dryRun = parsePresentationEmailDryRun();
  const now = new Date();

  const stats: PresentationEmailRunStats = {
    dryRun,
    skippedNotMonday: false,
    sent: 0,
    skippedAlreadySent: 0,
    errors: 0,
    mode: options.toEmail ? "override" : "leads",
    recipientCount: 0,
    recipients: [],
  };

  if (!forceSend && !isMondayInBusinessTz(now)) {
    stats.skippedNotMonday = true;
    console.log(
      `[presentation-email] skip: not Monday in ${BUSINESS_TZ} (today=${toDateStringInTimezone(now, BUSINESS_TZ)})`,
    );
    return stats;
  }

  const todayStr = toDateStringInTimezone(now, BUSINESS_TZ);
  const orgs = await prisma.organization.findMany({
    select: { id: true },
  });

  for (const { id: organizationId } of orgs) {
    const scopeKey = presentationEmailScopeKey(todayStr);
    if (await hasEmailSendLog(organizationId, scopeKey)) {
      stats.skippedAlreadySent += 1;
      console.log(
        `[presentation-email] skip already sent org=${organizationId} scopeKey=${scopeKey}`,
      );
      continue;
    }

    let mode: LeadGenRecipientMode | "override";
    let recipients: string[];

    if (options.toEmail?.trim()) {
      mode = "override";
      recipients = [options.toEmail.trim()];
    } else {
      const resolved = await resolveLeadGenRecipients(organizationId);
      mode = resolved.mode;
      recipients = resolved.recipients;
    }

    stats.mode = mode;
    stats.recipientCount = recipients.length;
    stats.recipients = recipients;

    if (dryRun) {
      console.log(
        `[presentation-email] DRY_RUN would send org=${organizationId} mode=${mode} count=${recipients.length} to=${recipients.join(",")}`,
      );
      stats.sent += recipients.length;
      continue;
    }

    try {
      const result = await sendPresentationEmail({ to: recipients });
      await createEmailSendLog(organizationId, scopeKey);
      stats.sent += result.sent;
      stats.errors += result.errors;
      console.log(
        `[presentation-email] sent org=${organizationId} mode=${mode} sent=${result.sent} errors=${result.errors}`,
      );
    } catch (err) {
      console.error(
        `[presentation-email] failed org=${organizationId}:`,
        err,
      );
      stats.errors += 1;
    }
  }

  return stats;
}
