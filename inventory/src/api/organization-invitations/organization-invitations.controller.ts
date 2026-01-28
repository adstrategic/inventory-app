import { Request, Response } from "express";
import * as service from "./organization-invitations.service";
import { getContext } from "../../middleware/context.middleware";
import { TypedRequest } from "zod-express-middleware";
import {
  createInvitationSchema,
  listInvitationsSchema,
  deleteUserSchema,
} from "./organization-invitations.validator";

/**
 * Handler para crear una invitación
 */
export const createInvitationHandler = async (
  req: TypedRequest<any, any, typeof createInvitationSchema>,
  res: Response
) => {
  const { organizacionId, usuario } = getContext(req);
  const data = req.body;
  const userId = req.user.sub;

  const invitation = await service.createInvitation(
    data,
    organizacionId,
    userId
  );

  res.status(201).json({
    message: "Invitation created successfully",
    invitation,
  });
};

/**
 * Handler para listar invitaciones
 */
export const listInvitationsHandler = async (
  req: TypedRequest<any, typeof listInvitationsSchema, any>,
  res: Response
) => {
  const { organizacionId } = getContext(req);
  const query = req.query;

  const result = await service.listInvitations({
    ...query,
    organizationId: organizacionId,
  });

  res.status(200).json(result);
};

/**
 * Handler para listar miembros de la organización
 */
export const listOrganizationMembersHandler = async (
  req: Request,
  res: Response
) => {
  const { organizacionId } = getContext(req);

  const members = await service.listOrganizationMembers(organizacionId);

  res.status(200).json({
    members,
    total: members.length,
  });
};

/**
 * Handler para eliminar un usuario de la organización
 * Solo permite eliminar usuarios con rol warehouse_manager
 */
export const deleteUserHandler = async (
  req: TypedRequest<typeof deleteUserSchema, any, any>,
  res: Response
) => {
  const { organizacionId } = getContext(req);
  const { userId } = req.params;

  const result = await service.deleteUser(userId, organizacionId);

  res.status(200).json({
    message: result.message,
    userId: result.userId,
    email: result.email,
  });
};
