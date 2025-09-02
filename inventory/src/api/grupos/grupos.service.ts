import { Prisma, PrismaClient } from "@prisma/client";
import { CrearGrupoDto, ActualizarGrupoDto } from "./grupos.validator";
import { prisma } from "../../server";
import { handlePrismaError } from "../../utils/prismaErrorHandler";

interface ListGruposOptions {
  page: number;
  limit: number;
  search?: string;
  organizacionId: string;
}

// Lista todos los grupos con paginación y búsqueda
export const listGrupos = async (options: ListGruposOptions) => {
  const { page, limit, search, organizacionId } = options;

  const skip = (page - 1) * limit;

  const where: Prisma.InvgruposWhereInput = { GOrganizacionId: organizacionId };
  if (search) {
    const searchNumber = parseInt(search);
    const isNumber = !isNaN(searchNumber);
    where.OR = [
      ...(isNumber ? [{ GNro: searchNumber }] : []),
      { GDescripcion: { contains: search, mode: "insensitive" } },
    ];
  }

  // Ejecutar ambas consultas (obtener datos y contar total) en una transacción
  const [grupos, total, lastNumber] = await prisma.$transaction([
    prisma.invgrupos.findMany({
      where,
      skip,
      take: limit,
      orderBy: { GNro: "asc" },
    }),
    prisma.invgrupos.count({ where }),
    prisma.invgrupos.findFirst({
      where: { GOrganizacionId: organizacionId },
      orderBy: { GNro: "desc" },
    }),
  ]);

  return { grupos, total };
};

// Obtiene un grupo por su ID
export const getGrupoById = async (
  orgSecuencia: number,
  organizacionId: string
) => {
  return prisma.invgrupos.findUnique({
    where: {
      GOrganizacionId_GOrgSecuencia: {
        GOrganizacionId: organizacionId,
        GOrgSecuencia: orgSecuencia,
      },
    },
  });
};

// Obtiene el siguiente número de grupo disponible
export const getSiguienteNumeroGrupo = async (organizacionId: string) => {
  const ultimoGrupo = await prisma.invgrupos.findFirst({
    where: { GOrganizacionId: organizacionId },
    orderBy: { GNro: "desc" },
  });

  return (ultimoGrupo?.GNro || 0) + 1;
};

// Crea un nuevo grupo
export const createGrupo = async (
  data: CrearGrupoDto,
  organizacionId: string,
  usuario: string
) => {
  return prisma.$transaction(async (tx) => {
    const grupoExistente = await prisma.invgrupos.findUnique({
      where: {
        GNro_GOrganizacionId: {
          GOrganizacionId: organizacionId,
          GNro: data.GNro,
        },
      },
    });

    if (grupoExistente) {
      throw new Error(`The group with number ${data.GNro} already exists.`);
    }

    // 1. Calcular el siguiente orgSecuencia disponible
    const ultimoSecuencial = await tx.invgrupos.findFirst({
      where: { GOrganizacionId: organizacionId },
      orderBy: { GOrgSecuencia: "desc" },
    });

    const siguienteSecuencial = (ultimoSecuencial?.GOrgSecuencia || 0) + 1;

    return tx.invgrupos.create({
      data: {
        ...data,
        GOrganizacionId: organizacionId,
        GOrgSecuencia: siguienteSecuencial,
        usuario,
      },
    });
  });
};

// Actualiza un grupo existente
export const updateGrupo = async (
  id: number,
  data: ActualizarGrupoDto,
  organizacionId: string
) => {
  if (data.GNro) {
    throw new Error("Can't change group number");
    // const nroEnUso = await prisma.invgrupos.findUnique({
    //   where: {
    //     GNro_GOrganizacionId: {
    //       GOrganizacionId: organizacionId,
    //       GNro: data.GNro,
    //     },
    //   },
    // });
    // if (nroEnUso) {
    //   throw new Error(`The group number ${data.GNro} is already in use.`);
    // }
  }

  // Actualizar SOLO si pertenece a la organización
  const result = await prisma.invgrupos.updateMany({
    where: { GId: id, GOrganizacionId: organizacionId },
    data,
  });

  if (result.count === 0) {
    throw new Error("Group not found or does not belong to the organization.");
  }

  // Devolver entidad resultante (shape consistente)
  return prisma.invgrupos.findFirst({
    where: { GId: id, GOrganizacionId: organizacionId },
  });
};

// Elimina un grupo
export const deleteGrupo = async (id: number, organizacionId: string) => {
  try {
    const result = await prisma.invgrupos.deleteMany({
      where: { GId: id, GOrganizacionId: organizacionId },
    });

    if (result.count === 0) {
      throw new Error(
        "Group not found or does not belong to the organization."
      );
    }
  } catch (error) {
    const errorInfo = handlePrismaError(error);
    throw new Error(errorInfo.message);
  }
};
