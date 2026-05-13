import "dotenv/config";
import { prisma } from "../core/db.js";
import { runStatementScheduledReminders } from "../api/factura/statement-scheduled-reminder.service.js";

async function main() {
  const startTime = new Date();
  console.log(
    `[CRON] Statement scheduled reminders starting at ${startTime.toISOString()}`,
  );

  try {
    const stats = await runStatementScheduledReminders();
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
