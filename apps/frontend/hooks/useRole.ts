"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { authClient, useSession } from "@/lib/auth-client";
import type { Role } from "@/lib/config/role-permissions";
import {
  hasGroupAccess,
  hasPathAccess,
  hasAnyRole as checkHasAnyRole,
  hasAllRoles as checkHasAllRoles,
} from "@/lib/config/role-permissions";

/**
 * Role / path checks for the sidebar and shortcuts (cookie session via Better Auth).
 * Uses organization plugin role endpoint as source of truth.
 */
export function useRole() {
  const { data: session, isPending } = useSession();
  const [memberRole, setMemberRole] = useState<Role | null>(null);
  const [rolePending, setRolePending] = useState(false);

  const isAuthenticated = Boolean(session);

  useEffect(() => {
    let cancelled = false;

    async function loadActiveRole() {
      if (!isAuthenticated) {
        setMemberRole(null);
        return;
      }

      setRolePending(true);
      const { data } = await authClient.organization.getActiveMemberRole();
      if (cancelled) return;

      const role = data?.role;
      if (role === "admin" || role === "warehouse_manager") {
        const normalizedRole: Role = role;
        setMemberRole(normalizedRole);
      } else {
        setMemberRole(null);
      }
      setRolePending(false);
    }

    void loadActiveRole();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const userRoles = useMemo(() => (memberRole ? [memberRole] : []), [memberRole]);

  /**
   * Check if user has a specific role
   */
  const hasRole = useCallback(
    (role: string): boolean => {
      return userRoles.some((userRole) => userRole === role);
    },
    [userRoles]
  );

  /**
   * Check if user has any of the specified roles
   */
  const hasAnyRole = useCallback(
    (roles: string[]): boolean => {
      return checkHasAnyRole(userRoles, roles as Role[]);
    },
    [userRoles]
  );

  /**
   * Check if user has all of the specified roles
   */
  const hasAllRoles = useCallback(
    (roles: string[]): boolean => {
      return checkHasAllRoles(userRoles, roles as Role[]);
    },
    [userRoles]
  );

  /**
   * Check if user has access to a specific group
   */
  const canAccessGroup = useCallback(
    (groupKey: string): boolean => {
      if (checkHasAnyRole(userRoles, ["admin"])) return true;

      // Check each role the user has
      for (const role of userRoles) {
        if (hasGroupAccess(role as Role, groupKey)) {
          return true;
        }
      }

      return false;
    },
    [userRoles]
  );

  /**
   * Check if user has access to a specific path
   */
  const canAccessPath = useCallback(
    (path: string): boolean => {
      if (checkHasAnyRole(userRoles, ["admin"])) return true;

      // Check each role the user has
      for (const role of userRoles) {
        if (hasPathAccess(role as Role, path)) {
          return true;
        }
      }

      return false;
    },
    [userRoles]
  );

  /**
   * Get the primary role (first role found, or null)
   */
  const getPrimaryRole = useCallback((): Role | null => {
    const primaryRoles: Role[] = ["admin", "warehouse_manager"];
    for (const role of primaryRoles) {
      if (userRoles.includes(role)) {
        return role;
      }
    }
    return null;
  }, [userRoles]);

  return {
    roles: userRoles,
    hasRole,
    hasAnyRole,
    hasAllRoles,
    canAccessGroup,
    canAccessPath,
    getPrimaryRole,
    isLoading: isPending || rolePending,
    isAuthenticated,
  };
}

