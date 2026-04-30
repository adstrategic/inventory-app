import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../core/db.js";
import type {
  UnidadMedidaDto,
  ActualizarUnidadMedidaDto,
} from "./unidades.validator.js";
import { handlePrismaError } from "../../utils/prismaErrorHandler.js";

interface ListUnidadesOptions {
  page: number;
  limit: number;
  search?: string;
  organizationId: string;
}

// Lista, pagina y busca unidades de medida
export const listUnidades = async (options: ListUnidadesOptions) => {
  const { page, limit, search, organizationId } = options;

  const skip = (page - 1) * limit;

  const where: Prisma.UnidadMedidaWhereInput = {
    UMOrganizationId: organizationId,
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
  organizationId: string,
) => {
  return prisma.unidadMedida.findUnique({
    where: {
      UMOrganizationId_UMOrgSecuencia: {
        UMOrganizationId: organizationId,
        UMOrgSecuencia: orgSecuencia,
      },
    },
  });
};

// Crea una nueva unidad de medida
export const createUnidad = async (
  data: UnidadMedidaDto,
  organizationId: string,
  usuario: string,
) => {
  // El schema de Prisma ya impone unicidad en el campo 'nombre',
  // por lo que la base de datos rechazará duplicados automáticamente.
  return prisma.$transaction(async (tx) => {
    // 1. Calcular el siguiente orgSecuencia disponible
    const ultimoSecuencial = await tx.unidadMedida.findFirst({
      where: { UMOrganizationId: organizationId },
      orderBy: { UMOrgSecuencia: "desc" },
    });

    const siguienteSecuencial = (ultimoSecuencial?.UMOrgSecuencia || 0) + 1;

    return tx.unidadMedida.create({
      data: {
        ...data,
        UMOrganizationId: organizationId,
        UMOrgSecuencia: siguienteSecuencial,
        usuario: usuario, // Campo de auditoría
      },
    });
  });
};

// Actualiza una unidad
export const updateUnidad = async (
  id: number,
  data: ActualizarUnidadMedidaDto,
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
