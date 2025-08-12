import { Request, Response } from "express";
import * as service from "./productos.service";
import { CrearProductoDto, ActualizarProductoDto } from "./productos.validator";

export const listProductosHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const { page = 1, search, grupoId, unidadMedidaId } = req.query;
    const limit = 10;

    const { productos, total } = await service.listProductos({
      page: Number(page),
      limit: Number(limit),
      search: search as string | undefined,
      grupoId: grupoId ? Number(grupoId) : undefined,
      unidadMedidaId: unidadMedidaId ? Number(unidadMedidaId) : undefined,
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

export const getProductoHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    const producto = await service.findProductoBySecuencia(
      organizacionId,
      parseInt(req.params.secuencia)
    );

    console.log(producto);

    if (!producto) {
      return res.status(404).json({ message: "Product not found." });
    }
    res.status(200).json(producto);
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const createProductoHandler = async (
  req: Request<{}, {}, CrearProductoDto>,
  res: Response
) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;
    const usuario = req.user.email;

    const producto = await service.createProducto(
      req.body,
      organizacionId,
      usuario
    );
    res.status(201).json(producto);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateProductoHandler = async (
  req: Request<{ id: string }, {}, ActualizarProductoDto>,
  res: Response
) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    const producto = await service.updateProducto(
      parseInt(req.params.id),
      req.body,
      organizacionId
    );
    res.status(200).json(producto);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteProductoHandler = async (req: Request, res: Response) => {
  try {
    const organizacionId = (
      Object.values(req.organizationId)[0] as { id: string }
    ).id;

    await service.deleteProducto(parseInt(req.params.id), organizacionId);
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
