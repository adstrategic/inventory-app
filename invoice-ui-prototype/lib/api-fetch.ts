/**
 * Base URL for the Express API (Better Auth + /api/inventario).
 * Browser uses NEXT_PUBLIC_API_URL (e.g. http://localhost:4000). During SSR in Docker,
 * set API_INTERNAL_URL (e.g. http://inventory:4000) so the server can reach Express.
 */
const publicApi =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:4000";

export const API_BASE_URL =
  typeof window !== "undefined"
    ? publicApi
    : (process.env.API_INTERNAL_URL?.replace(/\/$/, "") ?? publicApi);

export const jsonHeaders: HeadersInit = {
  "Content-Type": "application/json",
};

export function apiFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (
    !headers.has("Content-Type") &&
    init.body != null &&
    !(init.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(input, {
    ...init,
    credentials: "include",
    headers,
  });
}
