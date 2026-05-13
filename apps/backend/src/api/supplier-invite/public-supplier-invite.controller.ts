import type { Response } from "express";
import type { TypedRequest } from "zod-express-middleware";
import {
  inviteTokenParamSchema,
  publicRegistrarSupplierBodySchema,
} from "./supplier-invite.validator.js";
import {
  getInviteMetadataByRawToken,
  PublicInviteError,
  submitSupplierInviteRegistration,
} from "./supplier-invite.service.js";

export const getPublicInviteMetadataHandler = async (
  req: TypedRequest<typeof inviteTokenParamSchema, any, any>,
  res: Response,
) => {
  try {
    const { token } = req.params;
    const meta = await getInviteMetadataByRawToken(token);
    res.status(200).json(meta);
  } catch (e) {
    if (e instanceof PublicInviteError) {
      return res.status(e.status).json({ code: e.code, message: e.message });
    }
    console.error("getPublicInviteMetadataHandler", e);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const postPublicInviteSubmitHandler = async (
  req: TypedRequest<
    typeof inviteTokenParamSchema,
    any,
    typeof publicRegistrarSupplierBodySchema
  >,
  res: Response,
) => {
  try {
    const { token } = req.params;
    const supplier = await submitSupplierInviteRegistration(token, req.body);
    res.status(201).json({
      message: "Supplier registered successfully",
      supplier,
    });
  } catch (e) {
    if (e instanceof PublicInviteError) {
      return res.status(e.status).json({ code: e.code, message: e.message });
    }
    if (e instanceof Error) {
      return res.status(400).json({ message: e.message });
    }
    console.error("postPublicInviteSubmitHandler", e);
    res.status(500).json({ message: "Internal server error" });
  }
};
