"use client";

import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { authClient } from "@/lib/auth-client";
import {
  hasClientPermissions,
  type Entities,
  type PermissionFor,
} from "@/lib/permissions";
import { roles } from "@/lib/auth-config";

interface Props<E extends Entities> {
  entity: E;
  permissions: PermissionFor<E>[];
  fallback?: string;
  children: ReactNode;
}

export function PermissionGuard<E extends Entities>({
  entity,
  permissions,
  fallback = "/",
  children,
}: Props<E>) {
  const { data: activeOrganization, isPending: orgPending } =
    authClient.useActiveOrganization();
  const { data: session, isPending: sessionPending } = authClient.useSession();

  if (orgPending || sessionPending) return null;

  const currentMember = activeOrganization?.members?.find(
    (m) => m.userId === session?.user?.id,
  );
  const role = currentMember?.role as keyof typeof roles | undefined;

  if (!role || !hasClientPermissions(role, entity, permissions)) {
    redirect(fallback);
  }

  return <>{children}</>;
}
