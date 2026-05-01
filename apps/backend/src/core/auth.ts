import "dotenv/config";
import { createHash } from "node:crypto";
import { ac, roles } from "./auth-config.js";
import { prisma } from "./db.js";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { organization } from "better-auth/plugins/organization";

import { envVars } from "./envVars.js";
import {
  FixedWindowRateLimiter,
  getInviteIdFromHeaders,
  isInvitationPendingAndUnexpired,
  shouldGuardSignUpPath,
} from "./invite-signup.js";
import {
  enqueueInvitationEmailJob,
  enqueueResetPasswordEmailJob,
} from "../queue/auth-email.jobs.js";

const signUpRateLimiter = new FixedWindowRateLimiter({
  limit: 10,
  windowMs: 15 * 60 * 1000,
});

const acceptInvitationRateLimiter = new FixedWindowRateLimiter({
  limit: 20,
  windowMs: 15 * 60 * 1000,
});

const isDevelopment = process.env.NODE_ENV === "development";

function getIpHash(headers?: Headers): string {
  if (!headers) {
    return "unknown";
  }
  const ip =
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    "unknown";
  return createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

function getRateLimitKey(headers: Headers | undefined, intent: string): string {
  const userAgent = headers?.get("user-agent") ?? "unknown";
  return `${intent}:${getIpHash(headers)}:${createHash("sha256").update(userAgent).digest("hex").slice(0, 12)}`;
}

/**
 * Better Auth instance – session-based auth on the backend.
 * Handles: email/password, sessions (cookies), multi-tenant organizations with RBAC.
 * No JWT or bearer plugins; sessions only.
 */
export const auth = betterAuth({
  advanced: {
    // Only force third-party cookie attributes in production. In local dev
    // (`http://localhost`), these attributes can make session behavior flaky.
    defaultCookieAttributes: isDevelopment
      ? {
          sameSite: "lax",
          secure: false,
        }
      : {
          sameSite: "none",
          secure: true,
          partitioned: true,
        },
    // Kept disabled because frontend/api are not sibling subdomains of one parent domain.
    crossSubDomainCookies: { enabled: false },
  },

  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  // Single-tenant mode: always force sessions to the fixed organization.
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          return {
            data: {
              ...session,
              activeOrganizationId: envVars.SINGLE_ORG_ID,
            },
          };
        },
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    /** Invite-only: guarded in hooks.before with invitation validation. */
    disableSignUp: false,
    minPasswordLength: 8,
    requireEmailVerification: false,
    async sendResetPassword({ token, user, url }) {
      void enqueueResetPasswordEmailJob({
        appName: "Invoice Software",
        resetUrl: url,
        token,
        to: user.email,
        userName: user.name,
      }).then((result) => {
        if (!result) {
          console.error("auth_reset_password_enqueue_failed", {
            userId: user.id,
          });
        }
      });
    },
  },

  experimental: {
    joins: true,
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (shouldGuardSignUpPath(ctx.path)) {
        const inviteId = getInviteIdFromHeaders(ctx.headers);
        const rateLimit = signUpRateLimiter.consume(
          getRateLimitKey(ctx.headers, `signup:${inviteId ?? "missing"}`),
        );
        if (!rateLimit.allowed) {
          throw new APIError("TOO_MANY_REQUESTS", {
            message: "Too many attempts. Please try again shortly.",
          });
        }

        if (!inviteId) {
          console.warn("invite_signup_blocked_missing_id", {
            ipHash: getIpHash(ctx.headers),
            path: ctx.path,
          });
          throw new APIError("FORBIDDEN", {
            message: "Sign up is by invitation only.",
          });
        }

        const invitation = await prisma.invitation.findUnique({
          select: {
            email: true,
            expiresAt: true,
            id: true,
            organizationId: true,
            status: true,
          },
          where: { id: inviteId },
        });

        if (!invitation || !isInvitationPendingAndUnexpired(invitation)) {
          console.warn("invite_signup_blocked_invalid_invitation", {
            inviteId,
            ipHash: getIpHash(ctx.headers),
          });
          throw new APIError("BAD_REQUEST", {
            message: "Invalid or expired invitation.",
          });
        }

        // Inject the invitation email so the account is always created with the correct address,
        // regardless of what the client sent.
        (ctx.body as Record<string, unknown>).email = invitation.email;

        console.info("invite_signup_allowed", {
          inviteId,
          ipHash: getIpHash(ctx.headers),
          organizationId: invitation.organizationId,
        });
        return;
      }

      if (ctx.path === "/organization/accept-invitation") {
        const invitationId = (ctx.body as { invitationId?: string } | undefined)
          ?.invitationId;
        const rateLimit = acceptInvitationRateLimiter.consume(
          getRateLimitKey(ctx.headers, `accept:${invitationId ?? "missing"}`),
        );
        if (!rateLimit.allowed) {
          throw new APIError("TOO_MANY_REQUESTS", {
            message: "Too many attempts. Please try again shortly.",
          });
        }

        if (!invitationId) {
          throw new APIError("BAD_REQUEST", {
            message: "Invitation id is required.",
          });
        }

        const invitation = await prisma.invitation.findUnique({
          select: {
            email: true,
            expiresAt: true,
            id: true,
            organizationId: true,
            status: true,
          },
          where: { id: invitationId },
        });

        if (!invitation || !isInvitationPendingAndUnexpired(invitation)) {
          throw new APIError("BAD_REQUEST", {
            message: "Invalid or expired invitation.",
          });
        }

        const sessionUser = (
          ctx.context as { session?: { user?: { email?: string } } }
        ).session?.user;
        const userEmail = sessionUser?.email?.trim().toLowerCase();
        const inviteEmail = invitation.email.trim().toLowerCase();
        if (userEmail && userEmail !== inviteEmail) {
          console.warn("invite_accept_blocked_email_mismatch", {
            invitationId,
            inviteEmailHash: createHash("sha256")
              .update(inviteEmail)
              .digest("hex")
              .slice(0, 16),
            userEmailHash: createHash("sha256")
              .update(userEmail)
              .digest("hex")
              .slice(0, 16),
          });
          throw new APIError("FORBIDDEN", {
            message:
              "This invitation was sent to a different email. Ask an admin to resend it to your current email.",
          });
        }
      }
    }),
  },

  plugins: [
    organization({
      ac,
      /** Single-org deploy: org is created by DB seed, not via public API. */
      allowUserToCreateOrganization: false,
      invitationExpiresIn: 60 * 60 * 48, // 48 hours
      organizationHooks: {
        afterAcceptInvitation: async ({ organization, user }) => {
          console.log(
            `✓ ${user.email} accepted invitation to ${organization.name}`,
          );
        },
        afterCreateOrganization: async ({ organization, user }) => {
          // Ensure the creator's existing sessions have an active org set.
          // (New sessions are handled by `databaseHooks.session.create.before`.)
          try {
            await prisma.$executeRaw`
              UPDATE "auth"."session"
              SET "activeOrganizationId" = ${organization.id}
              WHERE "userId" = ${user.id};
            `;
          } catch (error) {
            // Don't block org creation if this can't be applied yet.
            console.error(
              "⚠ Failed to set activeOrganizationId on existing sessions:",
              error,
            );
          }
        },
        beforeSetActiveOrganization: async ({
          organizationId,
          user,
        }: {
          organizationId: null | string;
          user: { email: string; id: string; name: string };
        }) => {
          // Prevent org switching for this single-tenant product.
          if (!organizationId) return;
          if (organizationId !== envVars.SINGLE_ORG_ID) {
            throw new APIError("FORBIDDEN", {
              message: "You are not allowed to switch organizations.",
            });
          }
        },
      },
      organizationLimit: 1,
      roles: {
        admin: roles.admin,
        warehouse_manager: roles.warehouse_manager,
      },
      async sendInvitationEmail(data) {
        void enqueueInvitationEmailJob({
          appName: "Invoice Software",
          inviteId: data.id,
          inviterName: data.inviter.user.name,
          organizationName: data.organization.name,
          role: data.role,
          to: data.email,
        }).then((result) => {
          if (!result) {
            console.error("auth_invitation_enqueue_failed", {
              invitationId: data.id,
              organizationId: data.organization.id,
            });
          }
        });
      },
    }),
  ],

  secret: envVars.BETTER_AUTH_SECRET,

  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // 5 min
    },
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh every day
  },

  trustedOrigins: [envVars.FRONTEND_URL].filter(Boolean),
});

export type Auth = typeof auth;
