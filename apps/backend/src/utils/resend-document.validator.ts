import { z } from "zod";

/** Max recipients accepted for a single send/resend. */
export const MAX_DOCUMENT_RECIPIENTS = 10;

/** Trimmed, de-duplicated (case-insensitive) list of valid recipient emails. */
export const emailRecipientsSchema = z
  .array(z.string().trim().email("Valid email is required"))
  .min(1, "At least one recipient is required")
  .max(MAX_DOCUMENT_RECIPIENTS, `At most ${MAX_DOCUMENT_RECIPIENTS} recipients`)
  .transform((emails) => {
    const seen = new Set<string>();
    return emails.filter((email) => {
      const key = email.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  });

/** Internal mailboxes that can get a hidden (BCC) copy of a resent document. */
export const internalCopySchema = z.enum(["sales", "admin"]);
export type InternalCopy = z.infer<typeof internalCopySchema>;

/** Body for the "resend document by email" endpoints. */
export const resendDocumentBodySchema = z.object({
  emails: emailRecipientsSchema,
  /** Internal copies picked in the resend dialog; none by default. */
  internalCopies: z.array(internalCopySchema).max(2).default([]),
});
