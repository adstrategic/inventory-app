import { createAuthClient } from "better-auth/react";
import {
  lastLoginMethodClient,
  organizationClient,
} from "better-auth/client/plugins";
import { toast } from "sonner";
import { API_BASE_URL } from "./api-fetch";
import { ac, roles } from "./auth-config";

/**
 * Auth client targets the Express Better Auth origin (same as {@link API_BASE_URL}).
 */
export const authClient = createAuthClient({
  baseURL: API_BASE_URL.replace(/\/$/, ""),
  fetchOptions: {
    credentials: "include",
    onError(e) {
      if (e.error.status === 429) {
        toast.error("Too many requests. Please try again later.");
      }
    },
  },
  plugins: [
    organizationClient({
      ac,
      roles: {
        admin: roles.admin,
        warehouse_manager: roles.warehouse_manager,
      },
    }),
    lastLoginMethodClient(),
  ],
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;
