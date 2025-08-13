import { Request, Response } from "express";
import * as service from "./proveedores.service";
import {
  CrearProveedorDto,
  ActualizarProveedorDto,
} from "./proveedores.validator";

// Asumimos que un middleware de autenticación añade `user` y `organizationId` al objeto `req`.

export const createProveedorHandler = async (
  req: Request<{}, {}, CrearProveedorDto>,
  res: Response
) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const usuario = req.user.email;

    const nuevoProveedor = await service.createProveedor(
      req.body,
      organizacionId,
      usuario
    );
    res.status(201).json(nuevoProveedor);
  } catch (error: any) {
    console.log(error);
    res.status(400).json({ message: error.message });
  }
};

export const updateProveedorHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    const proveedorActualizado = await service.updateProveedor(
      parseInt(req.params.id),
      req.body,
      organizacionId
    );
    res.status(200).json(proveedorActualizado);
  } catch (error: any) {
    console.log(error);
    res.status(400).json({ message: error.message });
  }
};

export const getProveedorByIdHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    const proveedor = await service.getProveedorBySequence(
      parseInt(req.params.secuencia),
      organizacionId
    );
    if (!proveedor) {
      return res.status(404).json({ message: "Supplier not found" });
    }
    res.status(200).json(proveedor);
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const listProveedoresHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    const { page = 1, search } = req.query;
    const limit = 10;

    const { proveedores, total } = await service.listProveedores(
      Number(page),
      Number(limit),
      search as string,
      organizacionId
    );

    res.status(200).json({
      data: proveedores,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        totalItems: total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteProveedorHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    await service.deleteProveedor(parseInt(req.params.id), organizacionId);
    res.status(204).send(); // 204 No Content es estándar para un DELETE exitoso
  } catch (error: any) {
    // Si el servicio lanza un error por pedidos asociados, será un 400.
    res.status(400).json({ message: error.message });
  }
};
