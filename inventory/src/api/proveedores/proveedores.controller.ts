import { Request, Response } from "express";
import * as service from "./proveedores.service";
import {
  listProveedoresSchema,
  getProveedorBySecuenciaSchema,
  crearProveedorSchema,
  actualizarProveedorSchema,
  eliminarProveedorSchema,
} from "./proveedores.validator";
import { getContext } from "../../middleware/context.middleware";
import { TypedRequest } from "zod-express-middleware";

export const listProveedoresHandler = async (
  req: TypedRequest<any, typeof listProveedoresSchema, any>,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);

    const { page = 1, search } = req.query;
    const limit = 10;

    const { proveedores, total } = await service.listProveedores({
      page,
      limit,
      search,
      organizacionId,
    });

    res.status(200).json({
      data: proveedores,
      pagination: {
        page,
        limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getProveedorBySecuenciaHandler = async (
  req: TypedRequest<typeof getProveedorBySecuenciaSchema, any, any>,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { secuencia } = req.params;

    const proveedor = await service.getProveedorBySecuencia(
      secuencia,
      organizacionId
    );
    if (!proveedor) {
      return res.status(404).json({ message: "Supplier not found" });
    }
    res.status(200).json(proveedor);
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const createProveedorHandler = async (
  req: TypedRequest<any, any, typeof crearProveedorSchema>,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const data = req.body;

    const nuevoProveedor = await service.createProveedor(
      data,
      organizacionId,
      usuario
    );
    res.status(201).json(nuevoProveedor);
  } catch (error: any) {
    console.log(error);
    res.status(400).json({ message: error.message });
  }
};

export const updateProveedorHandler = async (
  req: TypedRequest<
    typeof actualizarProveedorSchema.params,
    any,
    typeof actualizarProveedorSchema.body
  >,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { id } = req.params;
    const data = req.body;

    const proveedorActualizado = await service.updateProveedor(
      id,
      data,
      organizacionId
    );
    res.status(200).json(proveedorActualizado);
  } catch (error: any) {
    console.log(error);
    res.status(400).json({ message: error.message });
  }
};

export const deleteProveedorHandler = async (
  req: TypedRequest<typeof eliminarProveedorSchema, any, any>,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { id } = req.params;

    await service.deleteProveedor(id, organizacionId);
    res.status(204).send(); // 204 No Content es estándar para un DELETE exitoso
  } catch (error: any) {
    // Si el servicio lanza un error por pedidos asociados, será un 400.
    res.status(400).json({ message: error.message });
  }
};
