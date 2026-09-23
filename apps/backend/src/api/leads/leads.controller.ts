import type { Response } from "express";
import type { TypedRequest } from "zod-express-middleware";
import { getContext } from "../../middleware/context.middleware.js";
import * as service from "./leads.service.js";
import {
  createLeadSchema,
  leadIdParamsSchema,
  updateLeadSchema,
} from "./leads.validator.js";

export const listLeadsHandler = async (
  req: TypedRequest<any, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const leads = await service.listLeads(organizationId);
    res.status(200).json({ data: leads });
  } catch {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const createLeadHandler = async (
  req: TypedRequest<any, any, typeof createLeadSchema>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const lead = await service.createLead(req.body, organizationId, usuario);
    res.status(201).json({ data: lead });
  } catch (error: any) {
    res.status(400).json({ message: error?.message || "Failed to create lead." });
  }
};

export const updateLeadHandler = async (
  req: TypedRequest<
    typeof leadIdParamsSchema,
    any,
    typeof updateLeadSchema
  >,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const lead = await service.updateLead(
      req.params.id,
      req.body,
      organizationId,
    );
    res.status(200).json({ data: lead });
  } catch (error: any) {
    const message = error?.message || "Failed to update lead.";
    const status = message === "Lead not found." ? 404 : 400;
    res.status(status).json({ message });
  }
};

export const deleteLeadHandler = async (
  req: TypedRequest<typeof leadIdParamsSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    await service.deleteLead(req.params.id, organizationId);
    res.status(204).send();
  } catch (error: any) {
    const message = error?.message || "Failed to delete lead.";
    const status = message === "Lead not found." ? 404 : 400;
    res.status(status).json({ message });
  }
};
