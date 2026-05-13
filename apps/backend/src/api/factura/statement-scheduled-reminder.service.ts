import { prisma } from "../../core/db.js";
import {
  BUSINESS_TZ,
  isMondayOrThursdayInBogota,
  toDateStringInTimezone,
} from "../../utils/business-dates.js";
import { getClienteIdsWithOutstandingBalance } from "./factura.service.js";
import { generateStatementPDF } from "./pdf/statement-pdf.service.js";
import { sendStatementScheduledReminderEmail } from "../../utils/email.service.js";
import {
  createEmailSendLog,
  hasEmailSendLog,
} from "./business-email-send-log.service.js";

export function statementCycleScopeKey(
  clienteId: number,
  calendarDateStr: string,
): string {
  return `statement_cycle:${clienteId}:${calendarDateStr}`;
}

export function parseStatementScheduledDryRun(): boolean {
  const v = (process.env.STATEMENT_SCHEDULED_DRY_RUN ?? "").trim().toLowerCase();
  return ["true", "1", "yes"].includes(v);
}

export interface StatementScheduledRunStats {
  dryRun: boolean;
  skippedNotMonThu: boolean;
  sent: number;
  skippedAlreadySent: number;
  skippedNoEmail: number;
  skippedDisabled: number;
  errors: number;
}

function clienteDisplayName(row: {
  CRazonSocial: string;
  CNombreCliente: string;
}): string {
  return (
    row.CRazonSocial?.trim() ||
    row.CNombreCliente?.trim() ||
    "Customer"
  );
}

export async function runStatementScheduledReminders(): Promise<StatementScheduledRunStats> {
  const dryRun = parseStatementScheduledDryRun();
  const now = new Date();

  const stats: StatementScheduledRunStats = {
    dryRun,
    skippedNotMonThu: false,
    sent: 0,
    skippedAlreadySent: 0,
    skippedNoEmail: 0,
    skippedDisabled: 0,
    errors: 0,
  };

  if (!isMondayOrThursdayInBogota(now)) {
    stats.skippedNotMonThu = true;
    console.log(
      `[statement-scheduled] skip: not Monday or Thursday in ${BUSINESS_TZ} (today=${toDateStringInTimezone(now, BUSINESS_TZ)})`,
    );
    return stats;
  }

  const todayStr = toDateStringInTimezone(now, BUSINESS_TZ);

  const orgs = await prisma.organization.findMany({
    select: { id: true, statementRemindersEnabled: true },
  });

  for (const { id: organizationId, statementRemindersEnabled } of orgs) {
    if (!statementRemindersEnabled) {
      stats.skippedDisabled += 1;
      console.log(
        `[statement-scheduled] skip disabled org=${organizationId}`,
      );
      continue;
    }

    const clienteIds =
      await getClienteIdsWithOutstandingBalance(organizationId);

    for (const clienteId of clienteIds) {
      const scopeKey = statementCycleScopeKey(clienteId, todayStr);
      if (await hasEmailSendLog(organizationId, scopeKey)) {
        stats.skippedAlreadySent += 1;
        continue;
      }

      const cltemae = await prisma.cltemae.findFirst({
        where: { CId: clienteId, COrganizationId: organizationId },
        select: {
          CCorreo1: true,
          CCorreo2: true,
          CRazonSocial: true,
          CNombreCliente: true,
        },
      });

      if (!cltemae) {
        stats.skippedNoEmail += 1;
        continue;
      }

      const emails = [cltemae.CCorreo1, cltemae.CCorreo2].filter(
        (e): e is string => Boolean(e && e !== "N/A"),
      );
      if (emails.length === 0) {
        stats.skippedNoEmail += 1;
        console.warn(
          `[statement-scheduled] skip no email org=${organizationId} clienteId=${clienteId}`,
        );
        continue;
      }

      if (dryRun) {
        console.log(
          `[statement-scheduled] DRY_RUN would send org=${organizationId} clienteId=${clienteId} emails=${emails.join(",")}`,
        );
        stats.sent += 1;
        continue;
      }

      try {
        const pdfBuffer = await generateStatementPDF(clienteId, organizationId);
        const clientName = clienteDisplayName(cltemae);
        const statementDate = now.toLocaleDateString("en-US", {
          month: "2-digit",
          day: "2-digit",
          year: "numeric",
        });

        let anySuccess = false;
        for (const toEmail of emails) {
          try {
            await sendStatementScheduledReminderEmail(
              toEmail,
              clientName,
              statementDate,
              pdfBuffer,
            );
            anySuccess = true;
          } catch (err) {
            console.error(
              `[statement-scheduled] email failed org=${organizationId} clienteId=${clienteId} to=${toEmail}:`,
              err,
            );
            stats.errors += 1;
          }
        }

        if (anySuccess) {
          await createEmailSendLog(organizationId, scopeKey);
          stats.sent += 1;
        }
      } catch (err) {
        console.error(
          `[statement-scheduled] failed org=${organizationId} clienteId=${clienteId}:`,
          err,
        );
        stats.errors += 1;
      }
    }
  }

  return stats;
}
