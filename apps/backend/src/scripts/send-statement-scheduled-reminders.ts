import "dotenv/config";
import { prisma } from "../core/db.js";
import {
  runStatementScheduledReminders,
  runStatementScheduledRemindersForTestEmail,
} from "../api/factura/statement-scheduled-reminder.service.js";

const DEFAULT_TEST_EMAIL = "adstrategicbusiness@gmail.com";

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

async function main() {
  const { test, testEmail } = parseTestMode();
  const startTime = new Date();
  const modeLabel = test ? `TEST (${testEmail})` : "production";
  console.log(
    `[CRON] Statement scheduled reminders (${modeLabel}) starting at ${startTime.toISOString()}`,
  );

  if (test) {
    console.log(
      `[CRON] Test mode: all statements go to ${testEmail} only — client emails are never used. Mon/Thu skipped, no send logs.`,
    );
  }

  try {
    const stats = test
      ? await runStatementScheduledRemindersForTestEmail(testEmail)
      : await runStatementScheduledReminders();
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
