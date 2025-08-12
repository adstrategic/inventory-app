import { Request, Response } from "express";
import * as service from "./tmovkar.service";

export const listTiposMovimientoHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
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

export const getTipoMovimientoBySequenceHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const tipo = await service.getTipoMovimientoBySequence(
      organizacionId,
      Number(req.params.sequence)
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
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const usuario = req.user.email;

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
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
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
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    await service.deleteTipoMovimiento(Number(req.params.id), organizacionId);
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
