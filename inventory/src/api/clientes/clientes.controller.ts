import { Request, Response } from "express";
import * as service from "./clientes.service";
import { getContext } from "../../middleware/context.middleware";
import { TypedRequest } from "zod-express-middleware";
import {
  listClientesSchema,
  getClienteBySecuenciaSchema,
  getClienteByIdSchema,
  crearClienteSchema,
  actualizarClienteSchema,
} from "./clientes.validator";
import { keycloakAdmin } from "../../utils/keycloak-admin";

/**
 * Handler para listar clientes con paginación y búsqueda
 */
export const listClientesHandler = async (
  req: TypedRequest<any, typeof listClientesSchema, any>,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);

    const { page = 1, search } = req.query;
    const limit = 10;

    const { clientes, total } = await service.listClientes({
      page,
      limit,
      search,
      organizacionId,
    });

    console.log(clientes);

    res.status(200).json({
      data: clientes,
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
 * Handler para obtener un cliente por su secuencia
 */
export const getClienteBySecuenciaHandler = async (
  req: TypedRequest<typeof getClienteBySecuenciaSchema, any, any>,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { secuencia } = req.params;

    const cliente = await service.getClienteBySecuencia(
      secuencia,
      organizacionId
    );

    if (!cliente) {
      return res.status(404).json({ message: "Customer not found." });
    }

    res.status(200).json(cliente);
  } catch (error: any) {
    console.error("Error getting customer:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * Handler para crear un nuevo cliente
 */
export const createClienteHandler = async (
  req: TypedRequest<any, any, typeof crearClienteSchema>,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const data = req.body;

    console.log(data.CFechaIngreso);

    const cliente = await service.createCliente(data, organizacionId, usuario);

    res.status(201).json({
      message: "Customer created successfully",
      cliente,
    });
  } catch (error: any) {
    console.error("Error creating customer:", error);

    // Handle field-specific validation errors
    if (error.fieldErrors) {
      res.status(400).json({
        fieldErrors: error.fieldErrors,
      });
      return;
    }

    // Handle generic errors
    res.status(400).json({
      message: error.message || "Error creating customer",
    });
  }
};

/**
 * Handler para actualizar un cliente existente
 */
export const updateClienteHandler = async (
  req: TypedRequest<
    typeof getClienteByIdSchema,
    any,
    typeof actualizarClienteSchema
  >,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { id } = req.params;
    const data = req.body;
    console.log(data);

    const cliente = await service.updateCliente(id, data, organizacionId);

    res.status(200).json(cliente);
  } catch (error: any) {
    console.error("Error updating customer:", error);

    // Handle field-specific validation errors
    if (error.fieldErrors) {
      return res.status(400).json({
        fieldErrors: error.fieldErrors,
      });
    }

    // Handle generic errors
    res.status(400).json({
      message: error.message || "Error updating customer",
    });
  }
};

/**
 * Handler para eliminar un cliente
 */
export const deleteClienteHandler = async (
  req: TypedRequest<typeof getClienteByIdSchema, any, any>,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { id } = req.params;

    await service.deleteCliente(id, organizacionId);

    res.status(204).send();
  } catch (error: any) {
    console.error("Error deleting customer:", error);
    res.status(400).json({
      message: error.message || "Error deleting customer",
    });
  }
};
