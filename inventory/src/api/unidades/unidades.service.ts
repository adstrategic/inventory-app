import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../core/db";
import {
  UnidadMedidaDto,
  ActualizarUnidadMedidaDto,
} from "./unidades.validator";
import { handlePrismaError } from "../../utils/prismaErrorHandler";

interface ListUnidadesOptions {
  page: number;
  limit: number;
  search?: string;
  organizacionId: string;
}

// Lista, pagina y busca unidades de medida
export const listUnidades = async (options: ListUnidadesOptions) => {
  const { page, limit, search, organizacionId } = options;

  const skip = (page - 1) * limit;

  const where: Prisma.UnidadMedidaWhereInput = {
    UMOrganizacionId: organizacionId,
  };

  if (search) {
    where.OR = [
      { UMNombre: { contains: search, mode: "insensitive" as const } },
      { UMDescripcion: { contains: search, mode: "insensitive" as const } },
    ];
  }

  // Transacción para obtener datos y conteo total de forma eficiente
  const [unidades, total] = await prisma.$transaction([
    prisma.unidadMedida.findMany({
      where,
      skip,
      take: limit,
      orderBy: { UMNombre: "asc" },
    }),
    prisma.unidadMedida.count({ where }),
  ]);

  return { unidades, total };
};

// Obtiene un grupo por su ID
export const getUnidadBySecuencia = async (
  orgSecuencia: number,
  organizacionId: string
) => {
  return prisma.unidadMedida.findUnique({
    where: {
      UMOrganizacionId_UMOrgSecuencia: {
        UMOrganizacionId: organizacionId,
        UMOrgSecuencia: orgSecuencia,
      },
    },
  });
};

// Crea una nueva unidad de medida
export const createUnidad = async (
  data: UnidadMedidaDto,
  organizacionId: string,
  usuario: string
) => {
  // El schema de Prisma ya impone unicidad en el campo 'nombre',
  // por lo que la base de datos rechazará duplicados automáticamente.
  return prisma.$transaction(async (tx) => {
    // 1. Calcular el siguiente orgSecuencia disponible
    const ultimoSecuencial = await tx.unidadMedida.findFirst({
      where: { UMOrganizacionId: organizacionId },
      orderBy: { UMOrgSecuencia: "desc" },
    });

    const siguienteSecuencial = (ultimoSecuencial?.UMOrgSecuencia || 0) + 1;

    return tx.unidadMedida.create({
      data: {
        ...data,
        UMOrganizacionId: organizacionId,
        UMOrgSecuencia: siguienteSecuencial,
        usuario: usuario, // Campo de auditoría
      },
    });
  });
};

// Actualiza una unidad
export const updateUnidad = async (
  id: number,
  data: ActualizarUnidadMedidaDto
) => {
  return prisma.unidadMedida.update({ where: { UMId: id }, data });
};

// Elimina una unidad
export const deleteUnidad = async (id: number) => {
  try {
    return await prisma.unidadMedida.delete({ where: { UMId: id } });
  } catch (error) {
    const errorInfo = handlePrismaError(error);
    throw new Error(errorInfo.message);
  }
};
