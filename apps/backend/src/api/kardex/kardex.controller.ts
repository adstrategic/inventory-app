import type { Request, Response } from "express";
import * as service from "./kardex.service.js";
import { getContext } from "../../middleware/context.middleware.js";

export const listKardexHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId, usuario, mes, ano } = getContext(req);

    const { page = 1, search, almacenId, productoId } = req.query;
    const limit = 10;

    const { kardex, total } = await service.listKardex({
      page: Number(page),
      limit: Number(limit),
      search: (search as string) || undefined,
      almacenId: almacenId ? Number(almacenId) : undefined,
      productoId: productoId ? Number(productoId) : undefined,
      organizationId,
      mes,
      ano,
    });

    res.status(200).json({
      data: kardex,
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

export const getKardexBySecuenciaHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { secuencia } = req.params;

    const kardex = await service.getKardexBySecuencia(
      organizationId,
      Number(secuencia),
    );

    if (!kardex) return res.status(404).json({ message: "Kardex not found." });
    res.status(200).json(kardex);
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const updateKardexSettingsHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const updated = await service.updateKardexSettings(
      Number(req.params.id),
      req.body,
      organizationId,
    );
    res.status(200).json(updated);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const listKardexLotesHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { id } = req.params;
    const { page = 1, search } = req.query;
    const limit = 10;

    const { kardexLotes, total } = await service.listKardexLotes(Number(id), {
      page: Number(page),
      limit: Number(limit),
      search: (search as string) || undefined,
      organizationId,
    });

    res.status(200).json({
      data: kardexLotes,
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

export const getLotesDisponiblesHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const { organizationId, usuario, mes, ano } = getContext(req);
    const { productoId, almacenId } = req.query;

    const { lotes } = await service.getLotesDisponiblesByProductoAlmacen({
      productoId: Number(productoId),
      almacenId: Number(almacenId),
      organizationId,
      mes,
      ano,
    });

    res.status(200).json({
      data: lotes,
    });
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};
