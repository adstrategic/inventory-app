import "dotenv/config";
import { prisma } from "../core/db.js";
import {
  runStatementScheduledReminders,
  runStatementScheduledRemindersForTestEmail,
} from "../api/factura/statement-scheduled-reminder.service.js";

const DEFAULT_TEST_EMAIL = "adstrategicbusiness@gmail.com";

/**
 * Env-var override for client scope. Returns undefined when not set so that
 * each org's own DB setting (`statementClientScope`) takes effect instead.
 * - "overdue": only clients with at least one overdue invoice.
 * - "balance": any client with outstanding balance.
 * - "all": all clients (use with caution; clients without balance will fail statement generation).
 */
function parseClientScope(): "overdue" | "balance" | "all" | undefined {
  const raw = (process.env.STATEMENT_SCHEDULED_CLIENT_SCOPE ?? "")
    .trim()
    .toLowerCase();
  if (raw === "balance" || raw === "all" || raw === "overdue") return raw;
  return undefined;
}

const CLIENT_SCOPE = parseClientScope();

/**
 * Optional comma-separated CIds to exclude, for temporary/manual operations.
 * Example: STATEMENT_SCHEDULED_EXCLUDED_CLIENT_IDS=77,102
 * Default is empty to preserve old behavior.
 */
const EXCLUDED_CLIENT_IDS = (process.env.STATEMENT_SCHEDULED_EXCLUDED_CLIENT_IDS ?? "")
  .split(",")
  .map((v) => Number(v.trim()))
  .filter((n) => Number.isInteger(n) && n > 0);

function parseTestMode(): { test: boolean; testEmail: string } {
  const argv = process.argv.slice(2);
  const test =
    argv.includes("--test") ||
    ["true", "1", "yes"].includes(
      (process.env.STATEMENT_SCHEDULED_TEST ?? "").trim().toLowerCase(),
    );

  const emailFlag = argv.find((a) => a.startsWith("--test-email="));
  const testEmail =
    emailFlag?.slice("--test-email=".length).trim() ||
    process.env.STATEMENT_SCHEDULED_TEST_EMAIL?.trim() ||
    DEFAULT_TEST_EMAIL;

  return { test, testEmail };
}

function parseForceSend(): boolean {
  const argv = process.argv.slice(2);
  return (
    argv.includes("--force") ||
    ["true", "1", "yes"].includes(
      (process.env.STATEMENT_SCHEDULED_FORCE_SEND ?? "").trim().toLowerCase(),
    )
  );
}

async function main() {
  const { test, testEmail } = parseTestMode();
  const forceSend = parseForceSend();
  const startTime = new Date();
  const modeLabel = test ? `TEST (${testEmail})` : "production";
  console.log(
    `[CRON] Statement scheduled reminders (${modeLabel}) starting at ${startTime.toISOString()}`,
  );

  if (test) {
    console.log(
      `[CRON] Test mode: all statements go to ${testEmail} only — client emails are never used. Mon/Thu skipped, no send logs.`,
    );
  } else if (forceSend) {
    console.log("[CRON] Force mode enabled: bypassing Mon/Thu schedule gate.");
  }

  try {
    const runOptions = {
      clientScope: CLIENT_SCOPE,
      forceSend,
      excludedClientIds: EXCLUDED_CLIENT_IDS,
    };
    const stats = test
      ? await runStatementScheduledRemindersForTestEmail(testEmail, runOptions)
      : await runStatementScheduledReminders(runOptions);
    const endTime = new Date();
    const duration = endTime.getTime() - startTime.getTime();
    console.log(
      `[CRON] Statement scheduled reminders finished at ${endTime.toISOString()} (${duration}ms)`,
    );
    console.log("[CRON] Stats:", JSON.stringify(stats));
  } catch (error) {
    console.error(
      `[CRON] Statement scheduled reminders failed at ${new Date().toISOString()}:`,
      error,
    );
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    process.exit(0);
  }
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
