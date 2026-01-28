import "dotenv/config";
import { processOutboxEvents } from "../workers/outbox-worker";

async function main() {
  console.log("Starting outbox event processing...");

  try {
    await processOutboxEvents();
    console.log("Outbox processing completed");
  } catch (error) {
    console.error("Error processing outbox events:", error);
    process.exit(1);
  } finally {
    // Note: We don't disconnect prisma here as it's a singleton
    // and may be used by other parts of the application
    process.exit(0);
  }
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});










