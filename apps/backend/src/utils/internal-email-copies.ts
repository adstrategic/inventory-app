/**
 * Internal copies (BCC to sales/admin/accounting@cimaproduceinc.com, the fixed copies
 * added to warehouse emails, admin failure alerts) are turned off when running locally
 * (NODE_ENV=development), so testing only emails the recipients you actually pick.
 *
 * Any other NODE_ENV (production, unset, test) keeps them on, so a misconfigured
 * server never silently stops sending internal copies.
 */
export function internalEmailCopiesEnabled(): boolean {
  return process.env.NODE_ENV !== "development";
}
