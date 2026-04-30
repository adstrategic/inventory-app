"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

/**
 * Enforces Better Auth session for the wrapped segment. Used only under `app/(protected)/`.
 * Session cookies are on the API origin (port 4000); this runs client-side with credentials.
 */
export function ClientAuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  console.log("session", session);

  const authenticated = (() => {
    if (session == null) return false;
    const hasUser = (session as { user?: unknown }).user != null;
    const hasSessionObj = (session as { session?: unknown }).session != null;
    return hasUser || hasSessionObj;
  })();

  useEffect(() => {
    if (!pathname || isPending) return;
    if (!authenticated) {
      router.replace("/sign-in");
    }
  }, [pathname, authenticated, isPending, router]);

  if (isPending || !authenticated) {
    return null;
  }

  return <>{children}</>;
}
