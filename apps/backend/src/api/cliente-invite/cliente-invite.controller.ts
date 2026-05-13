import type { Response } from "express";
import { prisma } from "../../core/db.js";
import { getContext } from "../../middleware/context.middleware.js";
import type { TypedRequest } from "zod-express-middleware";
import { sendClienteRegistroInviteEmail } from "../../utils/email.service.js";
import { crearClienteInviteSchema } from "./cliente-invite.validator.js";
import { createClienteInvite } from "./cliente-invite.service.js";

export const postClienteInviteHandler = async (
  req: TypedRequest<any, any, typeof crearClienteInviteSchema>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const dto = req.body;

    const { rawToken, expiresAt } = await createClienteInvite(
      organizationId,
      usuario,
      dto,
    );

    const baseUrl = (process.env.FRONTEND_URL || "").replace(/\/$/, "");
    const inviteUrl = `${baseUrl}/join-client/${encodeURIComponent(rawToken)}`;

    let emailSent = false;
    if (dto.invitedEmail) {
      const org = await prisma.organization.findUnique({
        where: { id: organizationId },
        select: { name: true },
      });
      if (org) {
        emailSent = await sendClienteRegistroInviteEmail({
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
      console.error("postClienteInviteHandler", e);
      return res.status(400).json({ message: e.message });
    }
    res.status(500).json({ message: "Internal server error" });
  }
};
