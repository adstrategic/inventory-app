import type { Response } from "express";
import * as service from "./catalogo-gastos.service.js";
import {
  listCatalogoGastosSchema,
  actualizarCatalogoGastoSchema,
  getCatalogoGastoBySecuenciaSchema,
  crearCatalogoGastoSchema,
  eliminarCatalogoGastoSchema,
} from "./catalogo-gastos.validator.js";
import { getContext } from "../../middleware/context.middleware.js";
import type { TypedRequest } from "zod-express-middleware";

export const listCatalogoGastosHandler = async (
  req: TypedRequest<any, typeof listCatalogoGastosSchema, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { page = 1, search } = req.query;
    const limit = 10;

    const { gastos, total } = await service.listCatalogoGastos({
      page: page,
      limit: limit,
      search: search,
      organizationId,
    });

    res.status(200).json({
      data: gastos,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        totalItems: total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const getCatalogoGastoHandler = async (
  req: TypedRequest<typeof getCatalogoGastoBySecuenciaSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { secuencia } = req.params;

    const gasto = await service.getCatalogoGastoBySecuencia(
      organizationId,
      Number(secuencia),
    );

    if (!gasto) {
      return res
        .status(404)
        .json({ message: "Expense catalog item not found." });
    }
    res.status(200).json(gasto);
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const createCatalogoGastoHandler = async (
  req: TypedRequest<any, any, typeof crearCatalogoGastoSchema>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const gasto = await service.createCatalogoGasto(
      req.body,
      organizationId,
      usuario,
    );
    res.status(201).json(gasto);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateCatalogoGastoHandler = async (
  req: TypedRequest<
    typeof actualizarCatalogoGastoSchema.params,
    typeof actualizarCatalogoGastoSchema.body,
    any
  >,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { id } = req.params;
    const data = req.body;

    const gasto = await service.updateCatalogoGasto(id, data, organizationId);
    res.status(200).json(gasto);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteCatalogoGastoHandler = async (
  req: TypedRequest<typeof eliminarCatalogoGastoSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { id } = req.params;

    await service.deleteCatalogoGasto(id, organizationId);
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
