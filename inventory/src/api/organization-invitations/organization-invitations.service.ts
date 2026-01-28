import { Prisma, InvitationStatus } from "../../generated/prisma/client";
import { prisma } from "../../core/db";
import {
  CreateInvitationDto,
  ListInvitationsDto,
  AcceptInvitationDto,
} from "./organization-invitations.validator";
import { keycloakAdmin } from "../../utils/keycloak-admin";
import crypto from "crypto";
import axios from "axios";

/**
 * Genera un código único de invitación en formato legible
 * Formato: ABC-123-XYZ (3 grupos de 3 caracteres alfanuméricos)
 */
function generateInvitationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Sin I, O, 0, 1 para evitar confusión
  const groups: string[] = [];

  for (let i = 0; i < 3; i++) {
    let group = "";
    for (let j = 0; j < 3; j++) {
      group += chars.charAt(crypto.randomInt(0, chars.length));
    }
    groups.push(group);
  }

  return groups.join("-");
}

/**
 * Crea una nueva invitación y usuario en Keycloak
 * Sends password reset email via Keycloak's execute-actions-email
 */
export const createInvitation = async (
  data: CreateInvitationDto,
  organizationId: string,
  createdBy: string
) => {
  let userId: string;
  let isNewUser = false;
  let invitation: any = null;

  try {
    let existingUser;

    existingUser = await keycloakAdmin.getUserByEmail(data.email);

    if (!existingUser) {
      // Step 2a: New user - Create in Keycloak
      isNewUser = true;

      userId = await keycloakAdmin.createUser({
        email: data.email,
        enabled: true,
        emailVerified: false,
        requiredActions: ["UPDATE_PASSWORD", "VERIFY_EMAIL"],
      });
    } else {
      // Step 2b: Existing user
      userId = existingUser.id;
    }

    // Step 3: Generate invitation code for audit trail
    let code: string;
    let attempts = 0;
    const maxAttempts = 10;

    
    // Step 4: Set expiration date
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Step 5: Add user to organization
    await keycloakAdmin.addUserToOrganization(userId, organizationId);

    // Step 6: Assign role to user
    await keycloakAdmin.assignRolesToUser(userId, [data.role]);

    // Step 7: Set organizationId attribute
    await keycloakAdmin.addOrganizationToUserAttributes(userId, organizationId);

    // Step 8: Create invitation record in database (after Keycloak operations succeed)
    invitation = await prisma.orgInvitation.create({
      data: {
        organizationId,
        email: data.email,
        role: data.role,
        createdBy,
        status: InvitationStatus.PENDING,
      },
      include: {
        organizacion: {
          select: {
            id: true,
            nombre: true,
          },
        },
      },
    });

    // Step 9: Send password reset email via Keycloak
    const frontendUrl = process.env.FRONTEND_URL;
    const clientId = process.env.KEYCLOAK_CLIENT_ID;

    await keycloakAdmin.sendExecuteActionsEmail(userId, ["UPDATE_PASSWORD"], {
      redirectUri: `${frontendUrl}/onboarding/complete`,
      clientId: clientId,
      lifespan: 86400, // 24 hours
    });

    // Step 10: Mark invitation as accepted (user is created and email sent)
    const updatedInvitation = await prisma.orgInvitation.update({
      where: { id: invitation.id },
      data: {
        status: InvitationStatus.ACCEPTED,
      },
      include: {
        organizacion: {
          select: {
            id: true,
            nombre: true,
          },
        },
      },
    });

    return updatedInvitation;
  } catch (error: any) {
    // If invitation was created but Keycloak operations failed, mark it as cancelled
    if (invitation && invitation.id) {
      try {
        await prisma.orgInvitation.update({
          where: { id: invitation.id },
          data: {
            status: InvitationStatus.CANCELLED,
          },
        });
      } catch (dbError: any) {
        console.error(
          "[Invitation] Error updating invitation status:",
          dbError
        );
      }
    }

    // Re-throw with user-friendly message
    if (error.message) {
      throw error; // Already has a user-friendly message
    }

    // Generic error fallback
    throw new Error(
      `Error processing the invitation: ${
        error.message || "Unknown error. Please check the server logs."
      }`
    );
  }
};

/**
 * Lista invitaciones de una organización
 */
export const listInvitations = async (
  options: ListInvitationsDto & { organizationId: string }
) => {
  const { page, limit, status, search, organizationId } = options;
  const skip = (page - 1) * limit;

  const where: Prisma.OrgInvitationWhereInput = {
    organizationId,
  };

  if (status) {
    where.status = status as InvitationStatus;
  }

  if (search) {
    where.OR = [
      { email: { contains: search, mode: "insensitive" } },
    ];
  }

  const [invitations, total] = await prisma.$transaction([
    prisma.orgInvitation.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        organizacion: {
          select: {
            id: true,
            nombre: true,
          },
        },
      },
    }),
    prisma.orgInvitation.count({ where }),
  ]);

  return {
    invitations,
    pagination: {
      page,
      limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Marca invitaciones expiradas automáticamente
 * (Puede ser llamado por un cron job)
 */
export const markExpiredInvitations = async () => {
  const now = new Date();
  const result = await prisma.orgInvitation.updateMany({
    where: {
      status: InvitationStatus.PENDING,
    },
    data: {
      status: InvitationStatus.EXPIRED,
    },
  });

  return result.count;
};

/**
 * Lists all organization members from Keycloak with their invitation status
 * @param organizationId - Organization ID in Keycloak
 * @returns Array of members with their details and invitation status
 */
export const listOrganizationMembers = async (organizationId: string) => {
  try {
    // Get all members from Keycloak organization
    const token = await keycloakAdmin.getToken();
    const baseUrl = process.env.KEYCLOAK_URL || "http://localhost:8080";
    const realm = process.env.KEYCLOAK_REALM || "cima";

    const membersResponse = await axios.get(
      `${baseUrl}/admin/realms/${realm}/organizations/${organizationId}/members`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const members = membersResponse.data || [];

    // Get all invitations for this organization
    const invitations = await prisma.orgInvitation.findMany({
      where: {
        organizationId,
      },
      orderBy: { createdAt: "desc" },
    });

    // Create a map of email -> invitation for quick lookup
    const invitationMap = new Map<string, (typeof invitations)[0]>();
    invitations.forEach((inv) => {
      if (inv.email) {
        // Keep the most recent invitation for each email
        if (
          !invitationMap.has(inv.email) ||
          inv.createdAt > invitationMap.get(inv.email)!.createdAt
        ) {
          invitationMap.set(inv.email.toLowerCase(), inv);
        }
      }
    });

    // Get roles for each member
    const membersWithDetails = await Promise.all(
      members.map(async (member: any) => {
        try {
          // Get user's realm roles
          const rolesResponse = await axios.get(
            `${baseUrl}/admin/realms/${realm}/users/${member.id}/role-mappings/realm`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          const roles = rolesResponse.data || [];
          const roleNames = roles.map((r: any) => r.name);

          // Find invitation status
          const email = member.email?.toLowerCase();
          const invitation = email ? invitationMap.get(email) : null;

          // Determine status
          let status: "active" | "pending" = "active";
          if (invitation) {
            if (invitation.status === InvitationStatus.PENDING) {
              status = "pending";
            }
          }

          return {
            id: member.id,
            email: member.email,
            firstName: member.firstName || "",
            lastName: member.lastName || "",
            username: member.username,
            enabled: member.enabled,
            emailVerified: member.emailVerified,
            roles: roleNames,
            status,
            invitationId: invitation?.id,
            invitationStatus: invitation?.status,
            invitationCreatedAt: invitation?.createdAt,
          };
        } catch (error: any) {
          console.error(
            `Error obteniendo detalles del miembro ${member.id}:`,
            error
          );
          // Return basic info if role fetch fails
          return {
            id: member.id,
            email: member.email,
            firstName: member.firstName || "",
            lastName: member.lastName || "",
            username: member.username,
            enabled: member.enabled,
            emailVerified: member.emailVerified,
            roles: [],
            status: "active" as const,
            invitationId: null,
            invitationStatus: null,
            invitationCreatedAt: null,
            invitationAcceptedAt: null,
          };
        }
      })
    );

    return membersWithDetails;
  } catch (error: any) {
    console.error("Error listando miembros de organización:", error);
    throw new Error("Error al obtener miembros de la organización");
  }
};

/**
 * Deletes a user from the organization
 * Only allows deletion of users with the warehouse_manager role
 * @param userId - User ID in Keycloak
 * @param organizationId - Organization ID
 * @returns Success message
 */
export const deleteUser = async (userId: string, organizationId: string) => {
  try {
    const token = await keycloakAdmin.getToken();
    const baseUrl = process.env.KEYCLOAK_URL || "http://localhost:8080";
    const realm = process.env.KEYCLOAK_REALM || "cima";

    // Step 1: Get user information
    const userResponse = await axios.get(
      `${baseUrl}/admin/realms/${realm}/users/${userId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const user = userResponse.data;
    const userEmail = user.email;

    if (!userEmail) {
      throw new Error("User email not found");
    }

    // Step 2: Verify user is a member of the organization
    const membersResponse = await axios.get(
      `${baseUrl}/admin/realms/${realm}/organizations/${organizationId}/members`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const members = membersResponse.data || [];
    const isMember = members.some((member: any) => member.id === userId);

    if (!isMember) {
      throw new Error("User is not a member of this organization");
    }

    // Step 3: Get user's roles to verify they have warehouse_manager role
    const rolesResponse = await axios.get(
      `${baseUrl}/admin/realms/${realm}/users/${userId}/role-mappings/realm`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const userRoles = rolesResponse.data || [];
    const roleNames = userRoles.map((r: any) => r.name);

    // Step 4: Verify user has warehouse_manager role
    if (!roleNames.includes("warehouse_manager")) {
      throw new Error(
        "Only users with the warehouse_manager role can be deleted"
      );
    }

    // Step 5: Remove user from organization
    await keycloakAdmin.removeUserFromOrganization(userId, organizationId);

    // Step 6: Update any related invitations to cancelled status
    if (userEmail) {
      await prisma.orgInvitation.updateMany({
        where: {
          organizationId,
          email: userEmail.toLowerCase(),
        },
        data: {
          status: InvitationStatus.CANCELLED,
        },
      });
    }

    return {
      message: "User deleted successfully from the organization",
      userId,
      email: userEmail,
    };
  } catch (error: any) {
    console.error("Error deleting user:", error);

    // Re-throw with user-friendly message
    if (error.message) {
      throw error; // Already has a user-friendly message
    }

    // Generic error fallback
    throw new Error(
      `Error deleting user: ${
        error.message || "Unknown error. Please check the server logs."
      }`
    );
  }
};
