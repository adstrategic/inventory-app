/**
 * Email fields stored in an outbox event payload when a document is issued.
 *
 * - `emails`: recipients picked in the dialog (omitted to fall back to the document's emails).
 * - `sendEmail: false`: the document was issued without emailing it. Omitted when true,
 *   so events created before this flag existed keep sending.
 */
export function outboxEmailPayload(
  emails: string[] | undefined,
  sendEmail = true,
): { emails?: string[]; sendEmail?: false } {
  if (!sendEmail) return { sendEmail: false };
  return emails?.length ? { emails } : {};
}

/** True when the event's document was issued without emailing it. */
export function outboxEmailDisabled(payload: unknown): boolean {
  return (
    typeof payload === "object" &&
    payload !== null &&
    (payload as { sendEmail?: unknown }).sendEmail === false
  );
}
