import type { Request, Response } from "express";
import * as service from "./vendedores.service.js";
import { getContext } from "../../middleware/context.middleware.js";
import type { TypedRequest } from "zod-express-middleware";
import {
  listVendedoresSchema,
  getVendedorBySecuenciaSchema,
  getVendedorByIdSchema,
  crearVendedorSchema,
  actualizarVendedorSchema,
} from "./vendedores.validator.js";

/**
 * Handler para listar vendedores con paginación y búsqueda
 */
export const listVendedoresHandler = async (
  req: TypedRequest<any, typeof listVendedoresSchema, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const { page = 1, search, sortBy, sortOrder } = req.query;
    const limit = 10;

    const { vendedores, total } = await service.listVendedores({
      page,
      limit,
      search,
      sortBy,
      sortOrder,
      organizationId,
    });

    res.status(200).json({
      data: vendedores,
      pagination: {
        page,
        limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error("Error listing customers:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * Handler para obtener un vendedor por su secuencia
 */
export const getVendedorBySecuenciaHandler = async (
  req: TypedRequest<typeof getVendedorBySecuenciaSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { secuencia } = req.params;

    const vendedor = await service.getVendedorBySecuencia(
      secuencia,
      organizationId,
    );

    if (!vendedor) {
      return res.status(404).json({ message: "Customer not found." });
    }

    res.status(200).json(vendedor);
  } catch (error: any) {
    console.error("Error getting customer:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * Handler para crear un nuevo vendedor
 */
export const createVendedorHandler = async (
  req: TypedRequest<any, any, typeof crearVendedorSchema>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const data = req.body;

    const vendedor = await service.createVendedor(
      data,
      organizationId,
      usuario,
    );

    res.status(201).json({
      message: "Vendor created successfully",
      vendedor,
    });
  } catch (error: any) {
    console.error("Error creating vendor:", error);

    // Handle field-specific validation errors
    if (error.fieldErrors) {
      res.status(400).json({
        fieldErrors: error.fieldErrors,
      });
      return;
    }

    // Handle generic errors
    res.status(400).json({
      message: error.message || "Error creating vendor",
    });
  }
};

/**
 * Handler para actualizar un vendedor existente
 */
export const updateVendedorHandler = async (
  req: TypedRequest<
    typeof getVendedorByIdSchema,
    any,
    typeof actualizarVendedorSchema
  >,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { id } = req.params;
    const data = req.body;

    const vendedor = await service.updateVendedor(id, data, organizationId);

    res.status(200).json(vendedor);
  } catch (error: any) {
    console.error("Error updating vendor:", error);

    // Handle field-specific validation errors
    if (error.fieldErrors) {
      return res.status(400).json({
        fieldErrors: error.fieldErrors,
      });
    }

    // Handle generic errors
    res.status(400).json({
      message: error.message || "Error updating vendor",
    });
  }
};

/**
 * Handler para eliminar un vendedor
 */
export const deleteVendedorHandler = async (
  req: TypedRequest<typeof getVendedorByIdSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { id } = req.params;

    await service.deleteVendedor(id, organizationId);

    res.status(204).send();
  } catch (error: any) {
    console.error("Error deleting vendor:", error);
    res.status(400).json({
      message: error.message || "Error deleting vendor",
    });
  }
};
