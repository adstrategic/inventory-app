import "dotenv/config";
import { prisma } from "../core/db.js";
import { runMarkInvoicesOverdue } from "../api/factura/mark-invoices-overdue.service.js";

async function main() {
  const startTime = new Date();
  console.log(
    `[CRON] Mark invoices overdue starting at ${startTime.toISOString()}`,
  );

  try {
    const stats = await runMarkInvoicesOverdue();
    const endTime = new Date();
    const duration = endTime.getTime() - startTime.getTime();
    console.log(
      `[CRON] Mark invoices overdue finished at ${endTime.toISOString()} (${duration}ms)`,
    );
    console.log("[CRON] Stats:", JSON.stringify(stats));
  } catch (error) {
    console.error(
      `[CRON] Mark invoices overdue failed at ${new Date().toISOString()}:`,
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
