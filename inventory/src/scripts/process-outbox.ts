import "dotenv/config";
import { processOutboxEvents } from "../workers/outbox-worker.js";

async function main() {
  const startTime = new Date();
  console.log(
    `[CRON] Starting outbox event processing at ${startTime.toISOString()}`,
  );

  try {
    await processOutboxEvents();
    const endTime = new Date();
    const duration = endTime.getTime() - startTime.getTime();
    console.log(
      `[CRON] Outbox processing completed at ${endTime.toISOString()} (duration: ${duration}ms)`,
    );
  } catch (error) {
    const endTime = new Date();
    console.error(
      `[CRON] Error processing outbox events at ${endTime.toISOString()}:`,
      error,
    );
    process.exit(1);
  } finally {
    // Note: Prisma connection will be closed when process exits
    // For cron jobs, explicit disconnection isn't necessary
    process.exit(0);
  }
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
