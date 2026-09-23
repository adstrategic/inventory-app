/**
 * Centralized env var parsing for the Better Auth backend.
 *
 * Keep this small and runtime-safe: if required secrets are missing, fail fast
 * so auth misconfiguration is caught on startup.
 */
export const envVars = {
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ?? "",
  FRONTEND_URL: process.env.FRONTEND_URL ?? "",
  RESEND_API_KEY: process.env.RESEND_API_KEY ?? "",
  RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL ?? "",
  /**
   * Single-tenant fixed organization ID.
   * Used to force `activeOrganizationId` and prevent org switching.
   */
  SINGLE_ORG_ID: process.env.SINGLE_ORG_ID ?? "",
  /**
   * Optional override for lead-generation emails (presentation cron + price list).
   * When set (typical for local/dev), all sends go to this address only.
   * When unset (production), sends go to active leads' emails.
   */
  LEAD_GEN_TEST_EMAIL: process.env.LEAD_GEN_TEST_EMAIL?.trim() || "",
};

if (!envVars.BETTER_AUTH_SECRET) {
  throw new Error("BETTER_AUTH_SECRET environment variable is required");
}

if (!envVars.FRONTEND_URL) {
  throw new Error("FRONTEND_URL environment variable is required");
}

if (!envVars.SINGLE_ORG_ID) {
  throw new Error(
    "SINGLE_ORG_ID environment variable is required for single-tenant mode",
  );
}

if (!envVars.RESEND_API_KEY) {
  throw new Error("RESEND_API_KEY environment variable is required");
}

if (!envVars.RESEND_FROM_EMAIL) {
  throw new Error("RESEND_FROM_EMAIL environment variable is required");
}
