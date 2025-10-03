import { Request, Response } from "express";
import * as service from "./clientes.service";
import { getContext } from "../../middleware/context.middleware";

export const listClientesHandler = async (req: Request, res: Response) => {
  try {
    const { organizacionId, usuario } = getContext(req);

    const { page = 1, search } = req.query;
    const limit = 10;

    const { clientes, total } = await service.listClientes({
      page: Number(page),
      limit: Number(limit),
      search: search as string | undefined,
      organizacionId,
    });

    res.status(200).json({
      data: clientes,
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
