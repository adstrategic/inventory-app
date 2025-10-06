import { Prisma } from "@prisma/client";
import { prisma } from "../../server";
import { ActualizarAlmacenDto, CrearAlmacenDto } from "./almacenes.validator";

interface ListAlmacenesOptions {
  page: number;
  limit: number;
  search?: string;
  organizacionId: string;
}

export const listAlmacenes = async (options: ListAlmacenesOptions) => {
  const { page, limit, search, organizacionId } = options;
  const skip = (page - 1) * limit;
  const where: Prisma.AlmacenWhereInput = {
    ALOrganizacionId: organizacionId,
    ...(search && {
      OR: [
        { ALNombre: { contains: search, mode: "insensitive" } },
        // { codigo: { contains: search, mode: "insensitive" } },
      ],
    }),
  };

  const [almacenes, total] = await prisma.$transaction([
    prisma.almacen.findMany({
      where,
      skip,
      take: limit,
      //   include: { claseAlmacen: true },
      orderBy: { ALNombre: "asc" },
      include: {
        ciudad: { include: { estado: { include: { pais: true } } } },
      },
    }),
    prisma.almacen.count({ where }),
  ]);
  return { almacenes, total };
};

export const getAlmacenBySecuencia = (
  sequence: number,
  organizacionId: string
) => {
  return prisma.almacen.findUnique({
    where: {
      ALOrganizacionId_ALOrgSecuencia: {
        ALOrganizacionId: organizacionId,
        ALOrgSecuencia: sequence,
      },
    },
    include: {
      ciudad: { include: { estado: { include: { pais: true } } } },
    },
  });
};

export const createAlmacen = async (
  data: CrearAlmacenDto,
  organizacionId: string,
  usuario: string
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Calcular el siguiente orgSecuencia disponible
    const ultimoSecuencial = await tx.almacen.findFirst({
      where: { ALOrganizacionId: organizacionId },
      orderBy: { ALOrgSecuencia: "desc" },
    });

    const siguienteSecuencial = (ultimoSecuencial?.ALOrgSecuencia || 0) + 1;

    return await tx.almacen.create({
      data: {
        ...data,
        ALOrganizacionId: organizacionId,
        ALOrgSecuencia: siguienteSecuencial,
        usuario,
      },
    });
  });
  //   const clase = await prisma.claseAlmacen.findFirst({
  //     where: { id: data.claseAlmacenId, organizacionId },
  //   });
  //   if (!clase)
  //     throw new Error(
  //       "La clase de almacén especificada no es válida para esta organización."
  //     );

  //   const almacenExistente = await prisma.almacen.findUnique({
  //     where: { organizacionId_codigo: { organizacionId, codigo: data.codigo } },
  //   });
  //   if (almacenExistente)
  //     throw new Error(`El almacén con código '${data.codigo}' ya existe.`);
};

export const updateAlmacen = async (
  id: number,
  data: ActualizarAlmacenDto,
  organizacionId: string
) => {
  const almacen = await prisma.almacen.findFirst({
    where: { ALId: id, ALOrganizacionId: organizacionId },
  });
  if (!almacen) throw new Error("Warehouse not found.");

  //   if (data.codigo && data.codigo !== almacen.codigo) {
  //     const codigoEnUso = await prisma.almacen.findUnique({
  //       where: { organizacionId_codigo: { organizacionId, codigo: data.codigo } },
  //     });
  //     if (codigoEnUso)
  //       throw new Error(`El código '${data.codigo}' ya está en uso.`);
  //   }

  //   if (data.claseAlmacenId && data.claseAlmacenId !== almacen.claseAlmacenId) {
  //     const clase = await prisma.claseAlmacen.findFirst({
  //       where: { id: data.claseAlmacenId, organizacionId },
  //     });
  //     if (!clase) throw new Error("La nueva clase de almacén no es válida.");
  //   }

  return prisma.almacen.update({ where: { ALId: id }, data });
};

export const deleteAlmacen = async (id: number, organizacionId: string) => {
  //   const almacen = await prisma.almacen.findFirst({
  //     where: { id, organizacionId },
  //   });
  //   if (!almacen) throw new Error("Almacén no encontrado.");

  return prisma.almacen.deleteMany({ where: { ALId: id } });
};
