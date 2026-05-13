import type { Response } from "express";
import { prisma } from "../../core/db.js";
import { getContext } from "../../middleware/context.middleware.js";
import type { TypedRequest } from "zod-express-middleware";
import { sendVendorRegistroInviteEmail } from "../../utils/email.service.js";
import { crearVendorInviteSchema } from "./vendor-invite.validator.js";
import { createVendorInvite } from "./vendor-invite.service.js";

export const postVendorInviteHandler = async (
  req: TypedRequest<any, any, typeof crearVendorInviteSchema>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const dto = req.body;

    const { rawToken, expiresAt } = await createVendorInvite(
      organizationId,
      usuario,
      dto,
    );

    const baseUrl = (process.env.FRONTEND_URL || "").replace(/\/$/, "");
    const inviteUrl = `${baseUrl}/join-vendor/${encodeURIComponent(rawToken)}`;

    let emailSent = false;
    if (dto.invitedEmail) {
      const org = await prisma.organization.findUnique({
        where: { id: organizationId },
        select: { name: true },
      });
      if (org) {
        emailSent = await sendVendorRegistroInviteEmail({
          to: dto.invitedEmail,
          organizationName: org.name,
          inviteUrl,
        });
      }
    }

    res.status(201).json({
      inviteUrl,
      expiresAt: expiresAt.toISOString(),
      emailSent,
    });
  } catch (e) {
    if (e instanceof Error) {
      console.error("postVendorInviteHandler", e);
      return res.status(400).json({ message: e.message });
    }
    res.status(500).json({ message: "Internal server error" });
  }
};
