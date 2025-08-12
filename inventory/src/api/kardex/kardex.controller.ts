import { Request, Response } from "express";
import * as service from "./kardex.service";

export const listKardexHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const { page = 1, search, almacenId, productoId } = req.query;
    const limit = 10;

    const { kardex, total } = await service.listKardex({
      page: Number(page),
      limit: Number(limit),
      search: (search as string) || undefined,
      almacenId: almacenId ? Number(almacenId) : undefined,
      productoId: productoId ? Number(productoId) : undefined,
      organizacionId,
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

export const getKardexByKeyHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const { productoId, almacenId } = req.params as any;
    const kardex = await service.getKardexByKey(
      organizacionId,
      Number(productoId),
      Number(almacenId)
    );
    if (!kardex) return res.status(404).json({ message: "Kardex not found." });
    res.status(200).json(kardex);
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const updateKardexSettingsHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const updated = await service.updateKardexSettings(
      Number(req.params.id),
      req.body,
      organizacionId
    );
    res.status(200).json(updated);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
