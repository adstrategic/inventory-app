/**
 * Role-based access control configuration
 * Defines which modules/groups each role can access
 */

export type Role = "warehouse_manager" | "org_admin" | "admin";

export interface ModuleAccess {
  groups: string[];
  paths: string[];
}

/**
 * Module access configuration per role
 */
export const rolePermissions: Record<Role, ModuleAccess> = {
  warehouse_manager: {
    groups: ["billing"],
    paths: [
      "/dispatch-orders", // Base path and all nested routes
    ],
  },
  org_admin: {
    groups: [
      "general",
      "wallet",
      "orders",
      "store",
      "documents",
      "billing",
      "liquidations",
      "organization",
    ],
    paths: ["*"], // All paths accessible
  },
  admin: {
    groups: [
      "general",
      "wallet",
      "orders",
      "store",
      "documents",
      "billing",
      "liquidations",
      "organization",
    ],
    paths: ["*"], // All paths accessible
  },
};

/**
 * Check if a role has access to a specific group
 */
export function hasGroupAccess(role: Role, groupKey: string): boolean {
  const access = rolePermissions[role];
  if (!access) return false;
  return access.groups.includes(groupKey);
}

/**
 * Check if a role has access to a specific path
 */
export function hasPathAccess(role: Role, path: string): boolean {
  const access = rolePermissions[role];
  if (!access) return false;

  // If paths includes "*", all paths are accessible
  if (access.paths.includes("*")) return true;

  // Check if path matches any allowed path (supports wildcards)
  return access.paths.some((allowedPath) => {
    // Exact match
    if (allowedPath === path) return true;

    // Prefix match for nested routes (e.g., /dispatch-orders/edit/123)
    // This allows /dispatch-orders to match /dispatch-orders/* routes
    if (path.startsWith(allowedPath + "/")) return true;
    
    // Also check if the path starts with the allowed path exactly
    // This handles cases like /dispatch-orders matching /dispatch-orders
    if (path === allowedPath) return true;

    return false;
  });
}

/**
 * Get all accessible groups for a role
 */
export function getAccessibleGroups(role: Role): string[] {
  return rolePermissions[role]?.groups || [];
}

/**
 * Get all accessible paths for a role
 */
export function getAccessiblePaths(role: Role): string[] {
  return rolePermissions[role]?.paths || [];
}

/**
 * Check if user has any of the required roles
 */
export function hasAnyRole(userRoles: string[], requiredRoles: Role[]): boolean {
  return requiredRoles.some((role) => userRoles.includes(role));
}

/**
 * Check if user has all required roles
 */
export function hasAllRoles(userRoles: string[], requiredRoles: Role[]): boolean {
  return requiredRoles.every((role) => userRoles.includes(role));
}

