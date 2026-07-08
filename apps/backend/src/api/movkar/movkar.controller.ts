import type { Request, Response } from "express";
import * as service from "./movkar.service.js";
import {
  actualizarCostoCeroSchema,
  buscarMovimientosSchema,
  crearMovimientoSchema,
  crearMovimientosBulkSchema,
  obtenerUltimoLoteSchema,
} from "./movkar.validator.js";
import { getContext } from "../../middleware/context.middleware.js";
import type { TypedRequest } from "zod-express-middleware";
import { prisma } from "../../core/db.js";

export const listarMovimientosHandler = async (
  req: TypedRequest<any, typeof buscarMovimientosSchema, any>,
  res: Response,
) => {
  try {
    const { organizationId, usuario, mes, ano } = getContext(req);

    // Validar parámetros de consulta
    const validatedQuery = buscarMovimientosSchema.parse(req.query);

    const { movimientos, total } = await service.listarMovimientos({
      ...validatedQuery,
      organizationId,
      mes,
      ano,
    });

    res.status(200).json({
      data: movimientos,
      pagination: {
        page: validatedQuery.page,
        limit: validatedQuery.limit,
        totalItems: total,
        totalPages: Math.ceil(total / validatedQuery.limit),
      },
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({
        message: "Invalid query parameters",
        errors: error.errors,
      });
    }
    console.error("Error en listarMovimientosHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const obtenerMovimientoPorSecuencialHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const secuencial = Number(req.params.secuencial);

    if (isNaN(secuencial) || secuencial <= 0) {
      return res.status(400).json({
        message: "Sequence must be a valid number greater than 0",
      });
    }

    const movimiento = await service.obtenerMovimientoPorSecuencial(
      secuencial,
      organizationId,
    );

    if (!movimiento) {
      return res.status(404).json({
        message: "Movement not found",
      });
    }

    res.status(200).json(movimiento);
  } catch (error: any) {
    console.error("Error en obtenerMovimientoPorSecuencialHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const crearMovimientoHandler = async (
  req: TypedRequest<any, any, typeof crearMovimientoSchema>,
  res: Response,
) => {
  try {
    const { organizationId, usuario, mes, ano } = getContext(req);
    const data = req.body;

    // Los datos ya están validados y transformados por el middleware validate
    const nuevoMovimiento = await service.crearMovimiento(
      {
        ...data,
        organizationId,
        mes,
        ano,
      },
      usuario,
      false,
    );

    res.status(201).json({
      message: "Movement created successfully",
      data: nuevoMovimiento,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({
        message: "Invalid input data",
        errors: error.errors,
      });
    }

    // Errores de negocio específicos
    return res.status(422).json({
      message: error.message,
      code: "VALIDATION_ERROR",
    });
  }
};

export const crearMovimientosBulkHandler = async (
  req: TypedRequest<any, any, typeof crearMovimientosBulkSchema>,
  res: Response,
) => {
  try {
    const { organizationId, usuario, mes, ano } = getContext(req);
    const { lineas } = req.body;

    const { data: created, count } = await service.crearMovimientosBulk(
      { lineas },
      organizationId,
      usuario,
      false,
      mes,
      ano,
    );

    res.status(201).json({
      message: `Created ${count} movement(s) successfully`,
      data: created,
      count,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({
        message: "Invalid input data",
        errors: error.errors,
      });
    }
    return res.status(422).json({
      message: error.message,
      code: "VALIDATION_ERROR",
    });
  }
};

export const obtenerCostoPromedioHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const { organizationId, usuario, mes, ano } = getContext(req);

    const { invcaruniId, almacenId } = req.query;

    if (!invcaruniId || !almacenId) {
      return res.status(400).json({
        message: "invcaruniId and almacenId are required",
      });
    }

    const resultado = await service.obtenerCostoPromedioProducto(
      prisma,
      organizationId,
      Number(invcaruniId),
      Number(almacenId),
      mes,
      ano,
    );

    res.status(200).json(resultado);
  } catch (error: any) {
    console.error("Error en obtenerCostoPromedioHandler:", error);
    res.status(500).json({
      message: "Internal server error",
      code: "INTERNAL_ERROR",
    });
  }
};

export const obtenerUltimoLoteHandler = async (
  req: TypedRequest<any, typeof obtenerUltimoLoteSchema, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { invcaruniId, almacenId, nroDocumento } = req.query;

    if (!invcaruniId || !almacenId) {
      return res.status(400).json({
        message: "invcaruniId and almacenId are required",
      });
    }

    const ultimoLote = await service.obtenerUltimoLoteDisponible(
      organizationId,
      Number(invcaruniId),
      Number(almacenId),
      nroDocumento as string | undefined,
    );

    res.status(200).json({ ultimoLote });
  } catch (error: any) {
    console.error("Error en obtenerUltimoLoteHandler:", error);
    res.status(500).json({
      message: "Internal server error",
      code: "INTERNAL_ERROR",
    });
  }
};

export const actualizarCostoCeroHandler = async (
  req: TypedRequest<any, any, typeof actualizarCostoCeroSchema>,
  res: Response,
) => {
  try {
    const { organizationId, mes, ano } = getContext(req);
    const movimientoId = Number(req.params.id);

    if (isNaN(movimientoId) || movimientoId <= 0) {
      return res.status(400).json({
        message: "Movement ID must be a valid number greater than 0",
      });
    }

    // El body ya está validado por el middleware
    const { nuevoCosto } = req.body;

    const resultado = await service.actualizarCostoEntradaCero(
      organizationId,
      movimientoId,
      nuevoCosto,
      mes,
      ano,
    );

    res.status(200).json({
      message: "Cost updated successfully",
      data: resultado,
    });
  } catch (error: any) {
    console.error("Error en actualizarCostoCeroHandler:", error);

    // Errores de validación de negocio
    if (
      error.message.includes("no encontrado") ||
      error.message.includes("No encontrado")
    ) {
      return res.status(404).json({
        message: error.message,
        code: "NOT_FOUND",
      });
    }

    if (
      error.message.includes("Debe actualizar primero") ||
      error.message.includes("Solo se pueden actualizar") ||
      error.message.includes("no es una entrada") ||
      error.message.includes("ya tiene un costo")
    ) {
      return res.status(422).json({
        message: error.message,
        code: "BUSINESS_RULE_VIOLATION",
      });
    }

    res.status(500).json({
      message: "Internal server error",
      code: "INTERNAL_ERROR",
    });
  }
};
