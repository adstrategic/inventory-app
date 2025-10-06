import { Request, Response } from "express";
import * as service from "./tmovkar.service";
import { getContext } from "../../middleware/context.middleware";

export const listTiposMovimientoHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);

    const { page = 1, search } = req.query;
    const limit = 10;

    const { tipos, total } = await service.listTiposMovimiento({
      page: Number(page),
      limit: Number(limit),
      search: (search as string) || "",
      organizacionId,
    });

    res.status(200).json({
      data: tipos,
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

export const getTipoMovimientoBySecuenciaHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);
    const { secuencia } = req.params;

    const tipo = await service.getTipoMovimientoBySecuencia(
      organizacionId,
      Number(secuencia)
    );
    if (!tipo) return res.status(404).json({ message: "Tipo no encontrado." });
    res.status(200).json(tipo);
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const createTipoMovimientoHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);

    const created = await service.createTipoMovimiento(
      req.body,
      organizacionId,
      usuario
    );
    res.status(201).json(created);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateTipoMovimientoHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);

    const updated = await service.updateTipoMovimiento(
      Number(req.params.id),
      req.body,
      organizacionId
    );
    res.status(200).json(updated);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteTipoMovimientoHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const { organizacionId, usuario } = getContext(req);

    await service.deleteTipoMovimiento(Number(req.params.id), organizacionId);
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
