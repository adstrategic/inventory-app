// import {
//   ClaseAlmacenDto,
//   ActualizarClaseAlmacenDto,
// } from "./clases-almacen.validator";
// import { prisma } from "../../server";
// import { Prisma } from "@prisma/client";

// interface ListClasesOptions {
//   page: number;
//   limit: number;
//   search?: string;
//   organizationId: string;
// }

// export const listClases = async (options: ListClasesOptions) => {
//   const { page, limit, search, organizationId } = options;

//   const skip = (page - 1) * limit;

//   // Construcción dinámica de la cláusula WHERE
//   const where: Prisma.ClaseAlmacenWhereInput = {
//     organizationId,
//   };

//   if (search) {
//     where.OR = [{ descripcion: { contains: search, mode: "insensitive" } }];
//   }

//   // Ejecutar ambas consultas (obtener datos y contar total) en una transacción
//   const [clasesAlmacen, total] = await prisma.$transaction([
//     prisma.claseAlmacen.findMany({
//       where,
//       skip,
//       take: limit,
//       orderBy: {
//         descripcion: "asc",
//       },
//     }),
//     prisma.claseAlmacen.count({ where }),
//   ]);

//   return { clasesAlmacen, total };
// };

// export const getClaseById = (id: number, organizationId: string) => {
//   return prisma.claseAlmacen.findFirst({
//     where: { id, organizationId },
//   });
// };

// export const createClase = async (
//   data: ClaseAlmacenDto,
//   organizationId: string
// ) => {
//   const claseExistente = await prisma.claseAlmacen.findUnique({
//     where: { organizationId_codigo: { organizationId, codigo: data.codigo } },
//   });
//   if (claseExistente) {
//     throw new Error(
//       `La clase de almacén con código '${data.codigo}' ya existe.`
//     );
//   }
//   return prisma.claseAlmacen.create({ data: { ...data, organizationId } });
// };

// export const updateClase = async (
//   id: number,
//   data: ActualizarClaseAlmacenDto,
//   organizationId: string
// ) => {
//   const claseActual = await prisma.claseAlmacen.findFirst({
//     where: { id, organizationId },
//   });
//   if (!claseActual) {
//     throw new Error("Clase de almacén no encontrada.");
//   }

//   if (data.codigo && data.codigo !== claseActual.codigo) {
//     const codigoEnUso = await prisma.claseAlmacen.findUnique({
//       where: { organizationId_codigo: { organizationId, codigo: data.codigo } },
//     });
//     if (codigoEnUso) {
//       throw new Error(`El código '${data.codigo}' ya está en uso.`);
//     }
//   }
//   return prisma.claseAlmacen.update({ where: { id }, data });
// };

// export const deleteClase = async (id: number, organizationId: string) => {
//   const clase = await prisma.claseAlmacen.findFirst({
//     where: { id, organizationId },
//   });
//   if (!clase) {
//     throw new Error("Clase de almacén no encontrada.");
//   }

//   const almacenesAsociados = await prisma.almacen.count({
//     where: { claseAlmacenId: id },
//   });
//   if (almacenesAsociados > 0) {
//     throw new Error(
//       "No se puede eliminar la clase porque está siendo usada por uno o más almacenes."
//     );
//   }
//   return prisma.claseAlmacen.delete({ where: { id } });
// };
