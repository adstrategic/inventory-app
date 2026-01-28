"use client";

import { useCallback, useMemo } from "react";
import { useSession } from "next-auth/react";
import type { Role } from "@/lib/config/role-permissions";
import {
  hasGroupAccess,
  hasPathAccess,
  hasAnyRole as checkHasAnyRole,
  hasAllRoles as checkHasAllRoles,
} from "@/lib/config/role-permissions";

/**
 * Custom hook to check user roles and permissions
 * Uses NextAuth session to get user roles
 */
export function useRole() {
  const { data: session, status } = useSession();
  
  // Memoize userRoles to prevent new array reference on every render
  const userRoles = useMemo(
    () => (session?.user?.roles || []) as string[],
    [session?.user?.roles]
  );

  /**
   * Check if user has a specific role
   */
  const hasRole = useCallback(
    (role: string): boolean => {
      return userRoles.includes(role);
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
      // If user has org_admin or admin, they have access to all groups
      if (checkHasAnyRole(userRoles, ["org_admin", "admin"])) return true;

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
      // If user has org_admin or admin, they have access to all paths
      if (checkHasAnyRole(userRoles, ["org_admin", "admin"])) return true;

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
    const primaryRoles: Role[] = ["org_admin", "admin", "warehouse_manager"];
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
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated",
  };
}

