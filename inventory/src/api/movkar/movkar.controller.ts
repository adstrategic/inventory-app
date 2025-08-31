import { Request, Response } from "express";
import * as service from "./movkar.service";
import {
  buscarMovimientosSchema,
  crearMovimientoCompletoSchema,
} from "./movkar.validator";

export const listarMovimientosHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    // Validar parámetros de consulta
    const validatedQuery = buscarMovimientosSchema.parse(req.query);

    const { movimientos, total } = await service.listarMovimientos({
      ...validatedQuery,
      organizacionId,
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
        message: "Parámetros de consulta inválidos",
        errors: error.errors,
      });
    }
    console.error("Error en listarMovimientosHandler:", error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
};

export const obtenerMovimientoPorSecuencialHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    const secuencial = Number(req.params.secuencial);

    if (isNaN(secuencial) || secuencial <= 0) {
      return res.status(400).json({
        message: "El secuencial debe ser un número válido mayor a 0",
      });
    }

    const movimiento = await service.obtenerMovimientoPorSecuencial(
      secuencial,
      organizacionId
    );

    if (!movimiento) {
      return res.status(404).json({
        message: "Movimiento no encontrado",
      });
    }

    res.status(200).json(movimiento);
  } catch (error: any) {
    console.error("Error en obtenerMovimientoPorSecuencialHandler:", error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
};

export const crearMovimientoHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const usuario = req.user.email;

    // Validar datos de entrada
    const validatedData = crearMovimientoCompletoSchema.parse(req.body);

    const nuevoMovimiento = await service.crearMovimiento(
      {
        ...validatedData.movimiento,
        invcaruniId: validatedData.invcaruniId,
        almacenId: validatedData.almacenId,
        organizacionId,
        ciudadId: validatedData.ciudadId,
      },
      usuario
    );

    res.status(201).json({
      message: "Movimiento creado exitosamente",
      data: nuevoMovimiento,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({
        message: "Datos de entrada inválidos",
        errors: error.errors,
      });
    }

    // Errores de negocio específicos
    if (
      error.message.includes("no registrada") ||
      error.message.includes("no encontrado") ||
      error.message.includes("no existe")
    ) {
      return res.status(422).json({
        message: error.message,
        code: "BUSINESS_RULE_VIOLATION",
      });
    }

    if (
      error.message.includes("existencias") ||
      error.message.includes("stock") ||
      error.message.includes("suficientes")
    ) {
      return res.status(422).json({
        message: error.message,
        code: "INSUFFICIENT_STOCK",
      });
    }

    if (error.message.includes("cerrado")) {
      return res.status(422).json({
        message: error.message,
        code: "PERIOD_CLOSED",
      });
    }

    if (
      error.message.includes("Requiere") ||
      error.message.includes("proveedor") ||
      error.message.includes("cliente")
    ) {
      return res.status(422).json({
        message: error.message,
        code: "MISSING_REQUIRED_RELATION",
      });
    }

    console.error("Error en crearMovimientoHandler:", error);
    res.status(500).json({
      message: "Error interno del servidor",
      code: "INTERNAL_ERROR",
    });
  }
};
