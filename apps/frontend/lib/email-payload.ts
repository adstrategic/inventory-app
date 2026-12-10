/** Internal mailboxes that can get a hidden (BCC) copy of a resent document. */
export type InternalCopy = "sales" | "admin";

/**
 * Email fields of an issue/emit request body: `{ sendEmail: false }` to issue without
 * emailing, otherwise the chosen recipients (none means the document's own emails).
 */
export function issueEmailBody(
  emails?: string[],
  sendEmail = true,
): { emails?: string[]; sendEmail?: false } {
  if (!sendEmail) return { sendEmail: false };
  return emails?.length ? { emails } : {};
}
