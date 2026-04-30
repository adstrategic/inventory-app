// import { Request, Response } from "express";
// import * as service from "./clases-almacen.service";

// export const listClasesHandler = async (req: Request, res: Response) => {
//   try {
//     const organizationId = (
//       Object.values(req.organizationId)[0] as { id: string }
//     ).id;
//     const { page = 1, search } = req.query;
//     const limit = 10;

//     const { clasesAlmacen, total } = await service.listClases({
//       page: Number(page),
//       limit: Number(limit),
//       search: search as string | undefined,
//       organizationId,
//     });

//     res.status(200).json({
//       data: clasesAlmacen,
//       pagination: {
//         page: Number(page),
//         limit: Number(limit),
//         totalItems: total,
//         totalPages: Math.ceil(total / Number(limit)),
//       },
//     });
//   } catch (error: any) {
//     res.status(500).json({ message: "Error interno del servidor." });
//   }
// };

// export const getClaseByIdHandler = async (req: Request, res: Response) => {
//   try {
//     const organizationId = (
//       Object.values(req.organizationId)[0] as { id: string }
//     ).id;

//     const clase = await service.getClaseById(
//       parseInt(req.params.id),
//       organizationId
//     );
//     if (!clase)
//       return res
//         .status(404)
//         .json({ message: "Clase de almacén no encontrada." });
//     res.status(200).json(clase);
//   } catch (error: any) {
//     res.status(500).json({ message: "Error interno del servidor." });
//   }
// };

// export const createClaseHandler = async (req: Request, res: Response) => {
//   try {
//     const organizationId = (
//       Object.values(req.organizationId)[0] as { id: string }
//     ).id;

//     const clase = await service.createClase(req.body, organizationId);
//     res.status(201).json(clase);
//   } catch (error: any) {
//     res.status(400).json({ message: error.message });
//   }
// };

// export const updateClaseHandler = async (req: Request, res: Response) => {
//   try {
//     const organizationId = (
//       Object.values(req.organizationId)[0] as { id: string }
//     ).id;

//     const clase = await service.updateClase(
//       parseInt(req.params.id),
//       req.body,
//       organizationId
//     );
//     res.status(200).json(clase);
//   } catch (error: any) {
//     res.status(400).json({ message: error.message });
//   }
// };

// export const deleteClaseHandler = async (req: Request, res: Response) => {
//   try {
//     const organizationId = (
//       Object.values(req.organizationId)[0] as { id: string }
//     ).id;

//     await service.deleteClase(parseInt(req.params.id), organizationId);
//     res.status(204).send();
//   } catch (error: any) {
//     res.status(400).json({ message: error.message });
//   }
// };
