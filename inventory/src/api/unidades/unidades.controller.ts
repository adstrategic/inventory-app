import { Request, Response } from "express";
import * as service from "./unidades.service";
import { listProductos } from "../productos/productos.service";

export const listUnidadesHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    const { page = 1, search } = req.query;
    const limit = 10;

    const { unidades, total } = await service.listUnidades({
      page: Number(page),
      limit: Number(limit),
      search: search as string | undefined,
      organizacionId,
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

export const getUnidadByIdHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    const unidad = await service.getUnidadBySequence(
      parseInt(req.params.secuencia),
      organizacionId
    );

    if (!unidad) return res.status(404).json({ message: "Unit not found." });
    res.status(200).json(unidad);
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const createUnidadHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    const usuario = req.user.email;
    const unidad = await service.createUnidad(
      req.body,
      organizacionId,
      usuario
    );
    res.status(201).json(unidad);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateUnidadHandler = async (req: Request, res: Response) => {
  try {
    const unidad = await service.updateUnidad(
      parseInt(req.params.id),
      req.body
    );
    res.status(200).json(unidad);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteUnidadHandler = async (req: Request, res: Response) => {
  try {
    await service.deleteUnidad(parseInt(req.params.id));
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getProductosByUnidadHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    const { page = 1, search } = req.query;
    const limit = 10;
    const unidadMedidaId = parseInt(req.params.id);

    // Reutilizar el servicio de productos existente
    const { productos, total } = await listProductos({
      page: Number(page),
      limit: Number(limit),
      search: search as string | undefined,
      unidadMedidaId,
      organizacionId,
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
    console.log(error);
    res.status(500).json({ message: "Internal server error." });
  }
};
