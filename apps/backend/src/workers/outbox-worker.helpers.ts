import { internalEmailCopiesEnabled } from "../utils/internal-email-copies.js";

interface EmailResults {
  sent?: string[];
  permanentFailed?: Array<{ email: string; error: string }>;
}

export function normalizeDispatchRecipientEmails(
  emails: Array<string | null | undefined>,
): string[] {
  return [...new Set(emails.filter((email): email is string => !!email && email !== "N/A"))];
}

export function filterPendingEmails(
  emails: string[],
  existingResults: EmailResults,
): string[] {
  let pending = [...emails];

  if (existingResults.permanentFailed) {
    const permanentFailedEmails = new Set(
      existingResults.permanentFailed.map((f) => f.email),
    );
    pending = pending.filter((email) => !permanentFailedEmails.has(email));
  }

  if (existingResults.sent) {
    const sentEmails = new Set(existingResults.sent);
    pending = pending.filter((email) => !sentEmails.has(email));
  }

  return pending;
}

/**
 * Internal addresses that receive a copy of everything the warehouse managers get for a
 * dispatch order (same email, same attachment).
 */
export const DISPATCH_ORDER_WAREHOUSE_COPY_EMAILS: readonly string[] = [
  "sales@cimaproduceinc.com",
  "admin@cimaproduceinc.com",
];

/**
 * Warehouse managers plus the fixed copy recipients, deduplicated.
 * Locally (NODE_ENV=development) the fixed copies are left out, and so they are when
 * `includeInternalCopies` is false (a dispatch order emitted without emailing the client).
 */
export function buildDispatchWarehouseRecipients(
  warehouseManagerEmails: Array<string | null | undefined>,
  { includeInternalCopies = true }: { includeInternalCopies?: boolean } = {},
): string[] {
  return normalizeDispatchRecipientEmails([
    ...warehouseManagerEmails,
    ...(includeInternalCopies && internalEmailCopiesEnabled()
      ? DISPATCH_ORDER_WAREHOUSE_COPY_EMAILS
      : []),
  ]);
}
