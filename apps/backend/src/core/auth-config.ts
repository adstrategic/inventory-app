import { createAccessControl } from "better-auth/plugins/access";

/**
 * Access control statement for the organization plugin.
 * Defines resources and actions for RBAC.
 */
export const statement = {
  organization: [
    "create",
    "update",
    "delete",
    "read",
    "invite_member",
    "remove_member",
    "update_member_role",
  ],
  member: ["read", "update", "delete"],
  invitation: ["create", "cancel", "read"],
  dispatchOrder: [
    "create",
    "read",
    "update",
    "delete",
    "emit",
    "dispatch",
    "void",
  ],
  invoice: ["create", "read", "update", "delete", "emit", "void"],
  purchaseOrder: ["create", "read", "update", "delete", "issue", "void"],
  payableInvoice: ["create", "read", "update", "delete", "void"],
} as const;

export const ac = createAccessControl(statement);

/**
 * Roles for multi-tenant organizations.
 * Pass these to the organization plugin on both server and client.
 */
export const admin = ac.newRole({
  organization: [
    "create",
    "update",
    "delete",
    "read",
    "invite_member",
    "remove_member",
    "update_member_role",
  ],
  member: ["read", "update", "delete"],
  invitation: ["create", "cancel", "read"],
  dispatchOrder: [
    "create",
    "read",
    "update",
    "delete",
    "emit",
    "dispatch",
    "void",
  ],
  invoice: ["create", "read", "update", "delete", "emit", "void"],
  purchaseOrder: ["create", "read", "update", "delete", "issue", "void"],
  payableInvoice: ["create", "read", "update", "delete", "void"],
});

export const warehouse_manager = ac.newRole({
  organization: ["read"],
  member: ["read"],
  invitation: ["read"],
  dispatchOrder: ["create", "read", "dispatch"],
  invoice: [],
  purchaseOrder: ["read"],
  payableInvoice: ["read"],
});

export const roles = {
  admin,
  warehouse_manager,
};
