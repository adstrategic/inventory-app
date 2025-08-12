import { Request, Response } from "express";
import * as service from "./almacenes.service";
import { handlePrismaError } from "../../utils/prismaErrorHandler";

export const listAlmacenesHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    const { page = 1, search } = req.query;
    const limit = 10;

    const { almacenes, total } = await service.listAlmacenes({
      page: Number(page),
      limit: Number(limit),
      search: search as string | undefined,
      organizacionId,
    });
    res.status(200).json({
      data: almacenes,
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

export const getAlmacenBySequenceHandler = async (
  req: Request,
  res: Response
) => {
  const organizacionId = (
    Object.values(req.organizationId)[0] as { id: string }
  ).id;

  try {
    const almacen = await service.getAlmacenBySequence(
      parseInt(req.params.sequence),
      organizacionId
    );
    if (!almacen)
      return res.status(404).json({ message: "Warehouse not found." });
    res.status(200).json(almacen);
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const createAlmacenHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const usuario = req.user.email;

    const almacen = await service.createAlmacen(
      req.body,
      organizacionId,
      usuario
    );
    res.status(201).json(almacen);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateAlmacenHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    const almacen = await service.updateAlmacen(
      parseInt(req.params.id),
      req.body,
      organizacionId
    );
    res.status(200).json(almacen);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteAlmacenHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    await service.deleteAlmacen(parseInt(req.params.id), organizacionId);
    res.status(204).send();
  } catch (error: any) {
    const errorInfo = handlePrismaError(error);
    res.status(400).json({ message: errorInfo.message });
  }
};
