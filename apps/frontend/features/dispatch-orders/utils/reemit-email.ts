/**
 * Copy shared by every "Re-emit" recipients dialog (details page, list and
 * edit form). Re-emitting without email skips only the client: the warehouse
 * still gets the updated document, as when an order is emitted without email.
 */
export const REEMIT_SKIP_EMAIL_LABEL = "Re-emit without client email";

export const REEMIT_SKIP_EMAIL_HINT =
  "The client won't get an email. The warehouse still gets the updated document and pick list. You can send it later with “Resend by email”.";

export function reemitToastDescription(sendEmail: boolean): string {
  return sendEmail
    ? "The updated document was sent to the warehouse and the client."
    : "The updated document was sent to the warehouse only; the client was not emailed.";
}
