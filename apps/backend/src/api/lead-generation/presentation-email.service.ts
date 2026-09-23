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
  getLeadGenTestEmail,
  sendPresentationEmail,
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
  /** Override recipient (e.g. test mode). Defaults to LEAD_GEN_TEST_EMAIL. */
  toEmail?: string;
}

export interface PresentationEmailRunStats {
  dryRun: boolean;
  skippedNotMonday: boolean;
  sent: number;
  skippedAlreadySent: number;
  errors: number;
  to: string;
}

export async function runPresentationEmails(
  options: PresentationEmailRunOptions = {},
): Promise<PresentationEmailRunStats> {
  const forceSend = options.forceSend ?? false;
  const dryRun = parsePresentationEmailDryRun();
  const to = (options.toEmail ?? getLeadGenTestEmail()).trim();
  const now = new Date();

  const stats: PresentationEmailRunStats = {
    dryRun,
    skippedNotMonday: false,
    sent: 0,
    skippedAlreadySent: 0,
    errors: 0,
    to,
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

    if (dryRun) {
      console.log(
        `[presentation-email] DRY_RUN would send org=${organizationId} to=${to}`,
      );
      stats.sent += 1;
      continue;
    }

    try {
      await sendPresentationEmail({ to });
      await createEmailSendLog(organizationId, scopeKey);
      stats.sent += 1;
      console.log(
        `[presentation-email] sent org=${organizationId} to=${to}`,
      );
    } catch (err) {
      console.error(
        `[presentation-email] failed org=${organizationId} to=${to}:`,
        err,
      );
      stats.errors += 1;
    }
  }

  return stats;
}
