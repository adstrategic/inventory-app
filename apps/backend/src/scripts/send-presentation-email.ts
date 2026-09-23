import "dotenv/config";
import { prisma } from "../core/db.js";
import { runPresentationEmails } from "../api/lead-generation/presentation-email.service.js";
import { getLeadGenTestEmail } from "../api/lead-generation/lead-generation-email.service.js";

/**
 * Cron entrypoint: Monday presentation email (test recipient for now).
 *
 * Railway schedule suggestion: "0 13 * * 1" UTC ≈ 8am EST / 9am EDT.
 * The Monday gate uses America/New_York so DST does not double-send.
 *
 * Future daily price-list cron will read getCatalog(org) and call
 * sendPriceListEmail with the same React Email template used by the
 * manual "Prepare send" button.
 */

function parseForceSend(): boolean {
  const argv = process.argv.slice(2);
  return (
    argv.includes("--force") ||
    ["true", "1", "yes"].includes(
      (process.env.LEAD_GEN_PRESENTATION_FORCE_SEND ?? "")
        .trim()
        .toLowerCase(),
    )
  );
}

function parseTestEmail(): string | undefined {
  const argv = process.argv.slice(2);
  const emailFlag = argv.find((a) => a.startsWith("--test-email="));
  if (emailFlag) {
    const value = emailFlag.slice("--test-email=".length).trim();
    return value || undefined;
  }
  const env = process.env.LEAD_GEN_PRESENTATION_TEST_EMAIL?.trim();
  return env || undefined;
}

async function main() {
  const forceSend = parseForceSend();
  const toEmail = parseTestEmail() ?? getLeadGenTestEmail();
  const startTime = new Date();

  console.log(
    `[CRON] Presentation email starting at ${startTime.toISOString()} to=${toEmail}`,
  );
  if (forceSend) {
    console.log(
      "[CRON] Force mode enabled: bypassing Monday schedule gate.",
    );
  }

  try {
    const stats = await runPresentationEmails({ forceSend, toEmail });
    const endTime = new Date();
    const duration = endTime.getTime() - startTime.getTime();
    console.log(
      `[CRON] Presentation email finished at ${endTime.toISOString()} (${duration}ms)`,
    );
    console.log("[CRON] Stats:", JSON.stringify(stats));
  } catch (error) {
    console.error(
      `[CRON] Presentation email failed at ${new Date().toISOString()}:`,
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
