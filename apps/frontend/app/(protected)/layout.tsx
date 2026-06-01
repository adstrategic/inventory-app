"use client";

import type { ReactNode } from "react";
import { ClientAuthGuard } from "@/components/client-auth-guard";
import { PeriodoProvider } from "@/lib/context/periodo-context";
import { PeriodoGuard } from "@/components/periodo/periodo-guard";

/** All routes under this group require a Better Auth session (see ClientAuthGuard). */
export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <ClientAuthGuard>
      <PeriodoProvider>
        <PeriodoGuard />
        {children}
      </PeriodoProvider>
    </ClientAuthGuard>
  );
}
