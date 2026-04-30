"use client";

import type { ReactNode } from "react";
import { ClientAuthGuard } from "@/components/client-auth-guard";

/** All routes under this group require a Better Auth session (see ClientAuthGuard). */
export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return <ClientAuthGuard>{children}</ClientAuthGuard>;
}
