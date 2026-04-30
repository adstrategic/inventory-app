import type { Request, Response } from "express";
import * as service from "./reservations.service.js";
import { getContext } from "../../middleware/context.middleware.js";
import type { TypedRequest } from "zod-express-middleware";
import { prisma } from "../../core/db.js";
import {
  createReservationSchema,
  listReservationsSchema,
  getReservationByIdSchema,
  releaseReservationSchema,
  getReservedQuantityByLoteSchema,
} from "./reservations.validator.js";

/**
 * Handler para crear una nueva reserva
 */
export const createReservationHandler = async (
  req: TypedRequest<any, any, typeof createReservationSchema>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const data = req.body;

    const reservation = await service.createReservation(
      data,
      organizationId,
      usuario,
    );

    res.status(201).json({
      data: reservation,
      message: "Reservation created successfully",
    });
  } catch (error: any) {
    console.error("Error creating reservation:", error);
    res.status(400).json({
      message: error.message || "Error creating reservation",
    });
  }
};

/**
 * Handler para listar reservas
 */
export const listReservationsHandler = async (
  req: TypedRequest<any, typeof listReservationsSchema, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const query = req.query;

    const { reservations, total } = await service.listReservations({
      ...query,
      organizationId,
    });

    res.status(200).json({
      data: reservations,
      pagination: {
        page: query.page || 1,
        limit: query.limit || 10,
        totalItems: total,
        totalPages: Math.ceil(total / (query.limit || 10)),
      },
    });
  } catch (error: any) {
    console.error("Error listing reservations:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Handler para obtener una reserva por ID
 */
export const getReservationByIdHandler = async (
  req: TypedRequest<typeof getReservationByIdSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { id } = req.params;

    const reservation = await service.getReservationById(id, organizationId);

    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found" });
    }

    res.status(200).json({ data: reservation });
  } catch (error: any) {
    console.error("Error getting reservation:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Handler para liberar una reserva manualmente
 */
export const releaseReservationHandler = async (
  req: TypedRequest<
    typeof getReservationByIdSchema,
    any,
    typeof releaseReservationSchema
  >,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { id } = req.params;
    const data = req.body;

    const reservation = await service.releaseReservation(
      id,
      data,
      organizationId,
    );

    res.status(200).json({
      data: reservation,
      message: "Reservation released successfully",
    });
  } catch (error: any) {
    console.error("Error releasing reservation:", error);
    res.status(400).json({
      message: error.message || "Error releasing reservation",
    });
  }
};

/**
 * Handler para obtener cantidad reservada por lote
 */
export const getReservedQuantityByLoteHandler = async (
  req: TypedRequest<typeof getReservedQuantityByLoteSchema, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { kardexLoteId } = req.params;

    const reservedQty = await prisma.$transaction(async (tx) => {
      return service.getReservedQuantityByLote(
        kardexLoteId,
        organizationId,
        tx,
      );
    });

    res.status(200).json({
      data: {
        kardexLoteId,
        cantidadReservada: reservedQty,
      },
    });
  } catch (error: any) {
    console.error("Error getting reserved quantity:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
