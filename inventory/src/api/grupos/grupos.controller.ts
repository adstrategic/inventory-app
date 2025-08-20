import { Request, Response } from "express";
import * as service from "./grupos.service";
import { listProductos } from "../productos/productos.service";

export const listGruposHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    const { page = 1, search } = req.query;
    const limit = 10;

    const { grupos, total } = await service.listGrupos({
      page: Number(page),
      limit: Number(limit),
      search: search as string | undefined,
      organizacionId,
    });

    res.status(200).json({
      data: grupos,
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

export const getGrupoByIdHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const grupo = await service.getGrupoById(
      parseInt(req.params.secuencia),
      organizacionId
    );
    if (!grupo) return res.status(404).json({ message: "Group not found." });
    res.status(200).json(grupo);
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const getSiguienteNumeroGrupoHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const siguienteNumero = await service.getSiguienteNumeroGrupo(
      organizacionId
    );
    res.status(200).json({ siguienteNumero });
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const createGrupoHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const usuario = req.user.email;

    const grupo = await service.createGrupo(req.body, organizacionId, usuario);
    res.status(201).json(grupo);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateGrupoHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const grupo = await service.updateGrupo(
      parseInt(req.params.id),
      req.body,
      organizacionId
    );
    res.status(200).json(grupo);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteGrupoHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    await service.deleteGrupo(parseInt(req.params.id), organizacionId);
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getProductosByGrupoHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    const { page = 1, search } = req.query;
    const limit = 10;
    const grupoId = parseInt(req.params.id);

    // Reutilizar el servicio de productos existente
    const { productos, total } = await listProductos({
      page: Number(page),
      limit: Number(limit),
      search: search as string | undefined,
      grupoId,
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
