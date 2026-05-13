import type { Request, Response } from "express";
import { type TypedRequest } from "zod-express-middleware";
import { prisma } from "../../core/db.js";
import { getContext } from "../../middleware/context.middleware.js";
import { updateReminderConfigSchema } from "./reminder-config.validator.js";

export const getReminderConfigHandler = async (
  req: Request,
  res: Response,
) => {
  const { organizationId } = getContext(req);

  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: { statementRemindersEnabled: true },
  });

  if (!organization) {
    return res.status(404).json({ message: "Organization not found." });
  }

  res.status(200).json({
    statementRemindersEnabled: organization.statementRemindersEnabled,
  });
};

export const updateReminderConfigHandler = async (
  req: TypedRequest<any, any, typeof updateReminderConfigSchema>,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { statementRemindersEnabled } = req.body;

  const updated = await prisma.organization.update({
    where: { id: organizationId },
    data: { statementRemindersEnabled },
    select: { statementRemindersEnabled: true },
  });

  res.status(200).json({
    statementRemindersEnabled: updated.statementRemindersEnabled,
  });
};
