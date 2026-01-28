import { Request, Response } from "express";
import * as service from "./productos.service";
import {
  listProductosSchema,
  actualizarProductoSchema,
  getProductoBySecuenciaSchema,
  crearProductoSchema,
  eliminarProductoSchema,
} from "./productos.validator";
import { getContext } from "../../middleware/context.middleware";
import { TypedRequest } from "zod-express-middleware";

export const listProductosHandler = async (
  req: TypedRequest<any, typeof listProductosSchema, any>,
  res: Response,
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const {
      page = 1,
      search,
      grupoId,
      grupoNro,
      unidadMedidaId,
      excludeGrupoNro,
      parentOnly,
    } = req.query;
    const limit = 10;

    const { productos, total } = await service.listProductos({
      page: page,
      limit: limit,
      search: search,
      grupoId: grupoId,
      grupoNro: grupoNro,
      unidadMedidaId: unidadMedidaId,
      excludeGrupoNro: excludeGrupoNro,
      parentOnly: parentOnly,
      organizacionId,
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
    console.log(error);
    res.status(500).json({ message: "Internal server error." });
  }
};

export const getProductoHandler = async (
  req: TypedRequest<typeof getProductoBySecuenciaSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { secuencia } = req.params;

    const producto = await service.getProductoBySecuencia(
      organizacionId,
      Number(secuencia),
    );

    console.log(producto);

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
    const { organizacionId, usuario } = getContext(req);

    const producto = await service.createProducto(
      req.body,
      organizacionId,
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
    const { organizacionId, usuario } = getContext(req);
    const { id } = req.params;
    const data = req.body;

    const producto = await service.updateProducto(id, data, organizacionId);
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
    const { organizacionId, usuario } = getContext(req);
    const { id } = req.params;

    await service.deleteProducto(id, organizacionId);
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
