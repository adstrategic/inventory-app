import type { Request, Response } from "express";
import * as service from "./tmovkar.service.js";
import { getContext } from "../../middleware/context.middleware.js";

export const listTiposMovimientoHandler = async (
  req: Request,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);

  const { page = 1, search } = req.query;
  const limit = 10;

  const { tipos, total } = await service.listTiposMovimiento({
    page: Number(page),
    limit: Number(limit),
    search: (search as string) || "",
    organizationId,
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
};

export const getTipoMovimientoBySecuenciaHandler = async (
  req: Request,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);
  const { secuencia } = req.params;

  const tipo = await service.getTipoMovimientoBySecuencia(
    organizationId,
    Number(secuencia),
  );
  if (!tipo) return res.status(404).json({ message: "Tipo no encontrado." });
  res.status(200).json(tipo);
};

export const createTipoMovimientoHandler = async (
  req: Request,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);

  const created = await service.createTipoMovimiento(
    req.body,
    organizationId,
    usuario,
  );
  res.status(201).json(created);
};

export const updateTipoMovimientoHandler = async (
  req: Request,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);

  const updated = await service.updateTipoMovimiento(
    Number(req.params.id),
    req.body,
    organizationId,
  );
  res.status(200).json(updated);
};

export const deleteTipoMovimientoHandler = async (
  req: Request,
  res: Response,
) => {
  const { organizationId, usuario } = getContext(req);

  await service.deleteTipoMovimiento(Number(req.params.id), organizationId);
  res.status(204).send();
};

export const getNextAvailableClassHandler = async (
  req: Request,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const { tipo } = req.query;

  if (!tipo || (tipo !== "1" && tipo !== "2")) {
    return res.status(400).json({
      message: "Invalid tipo. Must be 1 (Entry) or 2 (Exit).",
    });
  }

  const nextClass = await service.getNextAvailableClass(
    organizationId,
    Number(tipo),
  );
  res.status(200).json({ nextClass });
};

export const getAvailablePurposesHandler = async (
  req: Request,
  res: Response,
) => {
  const { organizationId } = getContext(req);
  const excludeTmovkarId = req.query.excludeTmovkarId
    ? Number(req.query.excludeTmovkarId)
    : undefined;

  const availablePurposes = await service.getAvailablePurposes(
    organizationId,
    excludeTmovkarId,
  );
  res.status(200).json({ data: availablePurposes });
};
