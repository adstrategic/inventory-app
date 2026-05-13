import type { Response } from "express";
import type { TypedRequest } from "zod-express-middleware";
import {
  inviteTokenParamSchema,
  publicCiudadesQuerySchema,
  publicRegistrarClienteBodySchema,
} from "./cliente-invite.validator.js";
import {
  getInviteMetadataByRawToken,
  PublicInviteError,
  searchCiudadesForInviteToken,
  submitClienteInviteRegistration,
} from "./cliente-invite.service.js";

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

export const getPublicInviteCiudadesHandler = async (
  req: TypedRequest<
    typeof inviteTokenParamSchema,
    typeof publicCiudadesQuerySchema,
    any
  >,
  res: Response,
) => {
  try {
    const { token } = req.params;
    const { q } = req.query;
    const data = await searchCiudadesForInviteToken(token, q);
    res.status(200).json(data);
  } catch (e) {
    if (e instanceof PublicInviteError) {
      return res.status(e.status).json({ code: e.code, message: e.message });
    }
    console.error("getPublicInviteCiudadesHandler", e);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const postPublicInviteSubmitHandler = async (
  req: TypedRequest<
    typeof inviteTokenParamSchema,
    any,
    typeof publicRegistrarClienteBodySchema
  >,
  res: Response,
) => {
  try {
    const { token } = req.params;
    const cliente = await submitClienteInviteRegistration(token, req.body);
    res.status(201).json({
      message: "Customer registered successfully",
      cliente,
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
