import type { Request, Response } from "express";
import * as service from "./grupos.service.js";
import { listProductos } from "../productos/productos.service.js";
import { getContext } from "../../middleware/context.middleware.js";
import { type TypedRequest } from "zod-express-middleware";
import {
  getGrupoBySecuenciaSchema,
  listGruposSchema,
  actualizarGrupoSchema,
  crearGrupoSchema,
  listProductosByGrupoSchema,
  getGrupoByIdSchema,
} from "./grupos.validator.js";

export const listGruposHandler = async (
  req: TypedRequest<any, typeof listGruposSchema, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const { page = 1, search } = req.query;
    const limit = 10;

    const { grupos, total } = await service.listGrupos({
      page,
      limit,
      search,
      organizationId,
    });

    res.status(200).json({
      data: grupos,
      pagination: {
        page,
        limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const getGrupoBySecuenciaHandler = async (
  req: TypedRequest<typeof getGrupoBySecuenciaSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { secuencia } = req.params;

    const grupo = await service.getGrupoBySecuencia(secuencia, organizationId);
    if (!grupo) return res.status(404).json({ message: "Group not found." });
    res.status(200).json(grupo);
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const getSiguienteNumeroGrupoHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const siguienteNumero =
      await service.getSiguienteNumeroGrupo(organizationId);
    res.status(200).json({ siguienteNumero });
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const getProductosByGrupoHandler = async (
  req: TypedRequest<any, typeof listProductosByGrupoSchema, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const { page = 1, search, grupoId } = req.query;
    const limit = 10;

    // Reutilizar el servicio de productos existente
    const { productos, total } = await listProductos({
      page,
      limit,
      search,
      grupoId,
      organizationId,
    });

    res.status(200).json({
      data: productos,
      pagination: {
        page,
        limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const createGrupoHandler = async (
  req: TypedRequest<any, any, typeof crearGrupoSchema>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const data = req.body;

    const grupo = await service.createGrupo(data, organizationId, usuario);
    res.status(201).json(grupo);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateGrupoHandler = async (
  req: TypedRequest<
    typeof getGrupoByIdSchema,
    any,
    typeof actualizarGrupoSchema
  >,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { id } = req.params;
    const data = req.body;

    const grupo = await service.updateGrupo(id, data, organizationId);
    res.status(200).json(grupo);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteGrupoHandler = async (
  req: TypedRequest<typeof getGrupoByIdSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { id } = req.params;

    await service.deleteGrupo(id, organizationId);
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
