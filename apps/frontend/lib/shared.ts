import type { ReadonlyURLSearchParams } from "next/navigation";

const allowedCallbackSet: ReadonlySet<string> = new Set(["/", "/device"]);
const inviteCallbackRegex = /^\/invite\/[^/?#]+$/;

const isAllowedCallbackURL = (value: string): boolean =>
  allowedCallbackSet.has(value) || inviteCallbackRegex.test(value);

export const getCallbackURL = (
  queryParams: ReadonlyURLSearchParams,
): string => {
  const callbackUrl = queryParams.get("callbackUrl");
  if (callbackUrl) {
    if (isAllowedCallbackURL(callbackUrl)) {
      return callbackUrl;
    }
    return "/";
  }
  return "/";
};
