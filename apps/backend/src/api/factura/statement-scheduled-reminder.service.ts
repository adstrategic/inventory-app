import { prisma } from "../../core/db.js";
import {
  BUSINESS_TZ,
  isMondayOrThursdayInBusinessTz,
  toDateStringInTimezone,
} from "../../utils/business-dates.js";
import {
  getClienteIdsWithOutstandingBalance,
  getClienteIdsWithOutstandingBalanceAndOverdue,
  getStatementData,
} from "./factura.service.js";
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

export interface StatementScheduledRunOptions {
  /**
   * Global override for client scope (e.g. from env var for manual runs).
   * When omitted, each org's own `statementClientScope` DB field is used.
   * - "overdue": only clients with at least one overdue invoice with balance.
   * - "balance": clients with any outstanding balance (active or overdue).
   * - "all": all clients in the organization.
   */
  clientScope?: "overdue" | "balance" | "all";
  /** When true, bypasses the Mon/Thu calendar gate. */
  forceSend?: boolean;
  /** Client CIds that must not receive scheduled statement reminders. */
  excludedClientIds?: number[];
}

async function getClienteIdsForStatementScheduledReminders(
  organizationId: string,
  clientScope: "overdue" | "balance" | "all" = "overdue",
  excludedClientIds: number[] = [],
): Promise<number[]> {
  let clienteIds: number[] = [];
  if (clientScope === "all") {
    const rows = await prisma.cltemae.findMany({
      where: { COrganizationId: organizationId },
      select: { CId: true },
    });
    clienteIds = rows.map((r) => r.CId);
  } else if (clientScope === "balance") {
    clienteIds = await getClienteIdsWithOutstandingBalance(organizationId);
  } else {
    clienteIds = await getClienteIdsWithOutstandingBalanceAndOverdue(
      organizationId,
    );
  }

  if (excludedClientIds.length === 0) return clienteIds;
  const excluded = new Set(excludedClientIds);
  return clienteIds.filter((id) => !excluded.has(id));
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

export interface StatementScheduledTestRunStats
  extends Omit<StatementScheduledRunStats, "skippedNotMonThu" | "skippedNoEmail"> {
  testMode: true;
  testEmail: string;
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

export async function runStatementScheduledReminders(
  options: StatementScheduledRunOptions = {},
): Promise<StatementScheduledRunStats> {
  const clientScope = options.clientScope; // undefined = use per-org DB setting
  const forceSend = options.forceSend ?? false;
  const excludedClientIds = options.excludedClientIds ?? [];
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

  if (!forceSend && !isMondayOrThursdayInBusinessTz(now)) {
    stats.skippedNotMonThu = true;
    console.log(
      `[statement-scheduled] skip: not Monday or Thursday in ${BUSINESS_TZ} (today=${toDateStringInTimezone(now, BUSINESS_TZ)})`,
    );
    return stats;
  }

  const todayStr = toDateStringInTimezone(now, BUSINESS_TZ);

  const orgs = await prisma.organization.findMany({
    select: { id: true, statementRemindersEnabled: true, statementClientScope: true },
  });

  for (const { id: organizationId, statementRemindersEnabled, statementClientScope: orgScope } of orgs) {
    if (!statementRemindersEnabled) {
      stats.skippedDisabled += 1;
      console.log(
        `[statement-scheduled] skip disabled org=${organizationId}`,
      );
      continue;
    }

    const resolvedScope = clientScope ?? (orgScope as "overdue" | "balance" | "all") ?? "overdue";
    console.log(
      `[statement-scheduled] org=${organizationId} scopeOverride=${clientScope ?? "(none)"} orgScope=${orgScope} resolvedScope=${resolvedScope}`,
    );

    const clienteIds = await getClienteIdsForStatementScheduledReminders(
      organizationId,
      resolvedScope,
      excludedClientIds,
    );
    console.log(
      `[statement-scheduled] org=${organizationId} resolvedScope=${resolvedScope} clientCount=${clienteIds.length} clientIds=[${clienteIds.join(",")}]`,
    );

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
        const { total } = await getStatementData(clienteId, organizationId);

        let anySuccess = false;
        for (const toEmail of emails) {
          try {
            await sendStatementScheduledReminderEmail(
              toEmail,
              clientName,
              total,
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

/** Test-only run: statements (per configured client scope) go to `testEmail` only (never client emails). */
export async function runStatementScheduledRemindersForTestEmail(
  testEmail: string,
  options: StatementScheduledRunOptions = {},
): Promise<StatementScheduledTestRunStats> {
  const clientScope = options.clientScope; // undefined = use per-org DB setting
  const excludedClientIds = options.excludedClientIds ?? [];
  const dryRun = parseStatementScheduledDryRun();
  const now = new Date();
  const redirectTo = testEmail.trim();

  const stats: StatementScheduledTestRunStats = {
    testMode: true,
    testEmail: redirectTo,
    dryRun,
    sent: 0,
    skippedAlreadySent: 0,
    skippedDisabled: 0,
    errors: 0,
  };

  console.log(
    `[statement-scheduled] TEST mode — all statements redirected to ${redirectTo} (client emails never used; no send logs; Mon/Thu skipped)`,
  );

  const orgs = await prisma.organization.findMany({
    select: { id: true, statementRemindersEnabled: true, statementClientScope: true },
  });

  for (const { id: organizationId, statementRemindersEnabled, statementClientScope: orgScope } of orgs) {
    if (!statementRemindersEnabled) {
      stats.skippedDisabled += 1;
      console.log(
        `[statement-scheduled] TEST skip disabled org=${organizationId}`,
      );
      continue;
    }

    const resolvedScope = clientScope ?? (orgScope as "overdue" | "balance" | "all") ?? "overdue";
    console.log(
      `[statement-scheduled] TEST org=${organizationId} scopeOverride=${clientScope ?? "(none)"} orgScope=${orgScope} resolvedScope=${resolvedScope}`,
    );

    const clienteIds = await getClienteIdsForStatementScheduledReminders(
      organizationId,
      resolvedScope,
      excludedClientIds,
    );
    console.log(
      `[statement-scheduled] TEST org=${organizationId} resolvedScope=${resolvedScope} clientCount=${clienteIds.length} clientIds=[${clienteIds.join(",")}]`,
    );

    for (const clienteId of clienteIds) {
      const cltemae = await prisma.cltemae.findFirst({
        where: { CId: clienteId, COrganizationId: organizationId },
        select: {
          CRazonSocial: true,
          CNombreCliente: true,
        },
      });

      const clientName = cltemae
        ? clienteDisplayName(cltemae)
        : `Cliente ${clienteId}`;

      if (dryRun) {
        console.log(
          `[statement-scheduled] TEST DRY_RUN would send org=${organizationId} clienteId=${clienteId} client=${clientName} to=${redirectTo} (not to client email)`,
        );
        stats.sent += 1;
        continue;
      }

      try {
        const pdfBuffer = await generateStatementPDF(clienteId, organizationId);
        const { total } = await getStatementData(clienteId, organizationId);

        await sendStatementScheduledReminderEmail(
          redirectTo,
          clientName,
          total,
          pdfBuffer,
          { skipBcc: true },
        );
        stats.sent += 1;
        console.log(
          `[statement-scheduled] TEST sent org=${organizationId} clienteId=${clienteId} client=${clientName} to=${redirectTo} (not to client email)`,
        );
      } catch (err) {
        console.error(
          `[statement-scheduled] TEST failed org=${organizationId} clienteId=${clienteId}:`,
          err,
        );
        stats.errors += 1;
      }
    }
  }

  return stats;
}
