import "dotenv/config";
import { prisma } from "../core/db.js";
import { runInvoiceDueTodayReminders } from "../api/factura/invoice-due-today-reminder.service.js";

async function main() {
  const startTime = new Date();
  console.log(
    `[CRON] Invoice due-today reminders starting at ${startTime.toISOString()}`,
  );

  try {
    const stats = await runInvoiceDueTodayReminders();
    const endTime = new Date();
    const duration = endTime.getTime() - startTime.getTime();
    console.log(
      `[CRON] Invoice due-today reminders finished at ${endTime.toISOString()} (${duration}ms)`,
    );
    console.log("[CRON] Stats:", JSON.stringify(stats));
  } catch (error) {
    console.error(
      `[CRON] Invoice due-today reminders failed at ${new Date().toISOString()}:`,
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
