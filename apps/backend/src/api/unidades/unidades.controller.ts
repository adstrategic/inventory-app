import type { Request, Response } from "express";
import * as service from "./unidades.service.js";
import { listProductos } from "../productos/productos.service.js";
import { getContext } from "../../middleware/context.middleware.js";

export const listUnidadesHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const { page = 1, search } = req.query as { page: string; search: string };
    const limit = 10;

    const { unidades, total } = await service.listUnidades({
      page: Number(page),
      limit: Number(limit),
      search: search,
      organizationId,
    });

    res.status(200).json({
      data: unidades,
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

export const getUnidadBySecuenciaHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const { secuencia } = req.params;

    const unidad = await service.getUnidadBySecuencia(
      Number(secuencia),
      organizationId,
    );

    if (!unidad) return res.status(404).json({ message: "Unit not found." });
    res.status(200).json(unidad);
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const createUnidadHandler = async (req: Request, res: Response) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const unidad = await service.createUnidad(
      req.body,
      organizationId,
      usuario,
    );
    res.status(201).json(unidad);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateUnidadHandler = async (req: Request, res: Response) => {
  try {
    const unidad = await service.updateUnidad(Number(req.params.id), req.body);
    res.status(200).json(unidad);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteUnidadHandler = async (req: Request, res: Response) => {
  try {
    await service.deleteUnidad(Number(req.params.id));
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getProductosByUnidadHandler = async (
  req: Request,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);

    const { page = 1, search } = req.query;
    const limit = 10;
    const unidadMedidaId = Number(req.params.id);

    // Reutilizar el servicio de productos existente
    const { productos, total } = await listProductos({
      page: Number(page),
      limit: Number(limit),
      search: search as string | undefined,
      unidadMedidaId,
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
