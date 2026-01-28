import { Request, Response } from "express";
import * as service from "./almacenes.service";
import { handlePrismaError } from "../../utils/prismaErrorHandler";
import { getContext } from "../../middleware/context.middleware";
import { TypedRequest } from "zod-express-middleware";
import {
  listAlmacenesSchema,
  getAlmacenBySecuenciaSchema,
  crearAlmacenSchema,
  actualizarAlmacenSchema,
  getAlmacenByIdSchema,
} from "./almacenes.validator";

export const listAlmacenesHandler = async (
  req: TypedRequest<any, typeof listAlmacenesSchema, any>,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);

    const { page = 1, search } = req.query;
    const limit = 10;

    const { almacenes, total } = await service.listAlmacenes({
      page,
      limit,
      search,
      organizacionId,
    });

    res.status(200).json({
      data: almacenes,
      pagination: {
        page: page,
        limit: limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const getAlmacenBySecuenciaHandler = async (
  req: TypedRequest<typeof getAlmacenBySecuenciaSchema, any, any>,
  res: Response
) => {
  const { organizacionId } = getContext(req);
  const { secuencia } = req.params;

  try {
    const almacen = await service.getAlmacenBySecuencia(
      secuencia,
      organizacionId
    );
    if (!almacen)
      return res.status(404).json({ message: "Warehouse not found." });
    res.status(200).json(almacen);
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const createAlmacenHandler = async (
  req: TypedRequest<typeof crearAlmacenSchema, any, any>,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const data = req.body;

    const almacen = await service.createAlmacen(data, organizacionId, usuario);
    res.status(201).json(almacen);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateAlmacenHandler = async (
  req: TypedRequest<
    typeof getAlmacenByIdSchema,
    any,
    typeof actualizarAlmacenSchema
  >,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { id } = req.params;
    const data = req.body;

    const almacen = await service.updateAlmacen(id, data, organizacionId);
    res.status(200).json(almacen);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteAlmacenHandler = async (
  req: TypedRequest<typeof getAlmacenByIdSchema, any, any>,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { id } = req.params;

    await service.deleteAlmacen(id, organizacionId);
    res.status(204).send();
  } catch (error: any) {
    const errorInfo = handlePrismaError(error);
    res.status(400).json({ message: errorInfo.message });
  }
};
