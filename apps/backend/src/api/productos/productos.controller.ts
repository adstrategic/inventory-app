import type { Request, Response } from "express";
import * as service from "./productos.service.js";
import {
  listProductosSchema,
  actualizarProductoSchema,
  getProductoBySecuenciaSchema,
  crearProductoSchema,
  eliminarProductoSchema,
} from "./productos.validator.js";
import { getContext } from "../../middleware/context.middleware.js";
import type { TypedRequest } from "zod-express-middleware";

export const listProductosHandler = async (
  req: TypedRequest<any, typeof listProductosSchema, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const {
      page = 1,
      search,
      grupoId,
      grupoNro,
      paisId,
      unidadMedidaId,
      excludeGrupoNro,
      groupByDescription,
    } = req.query;
    const limit = 10;

    const { productos, total } = await service.listProductos({
      page: page,
      limit: limit,
      search: search,
      grupoId: grupoId,
      grupoNro: grupoNro,
      paisId: paisId,
      unidadMedidaId: unidadMedidaId,
      excludeGrupoNro: excludeGrupoNro,
      groupByDescription: groupByDescription,
      organizationId,
    });

    res.status(200).json({
      data: productos,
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

export const getProductoHandler = async (
  req: TypedRequest<typeof getProductoBySecuenciaSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { secuencia } = req.params;

    const producto = await service.getProductoBySecuencia(
      organizationId,
      Number(secuencia),
    );

    if (!producto) {
      return res.status(404).json({ message: "Product not found." });
    }
    res.status(200).json(producto);
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const createProductoHandler = async (
  req: TypedRequest<any, any, typeof crearProductoSchema>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const producto = await service.createProducto(
      req.body,
      organizationId,
      usuario,
    );
    res.status(201).json(producto);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateProductoHandler = async (
  req: TypedRequest<
    typeof actualizarProductoSchema.params,
    typeof actualizarProductoSchema.body,
    any
  >,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { id } = req.params;
    const data = req.body;

    const producto = await service.updateProducto(id, data, organizationId);
    res.status(200).json(producto);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteProductoHandler = async (
  req: TypedRequest<typeof eliminarProductoSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { id } = req.params;

    await service.deleteProducto(id, organizationId);
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
