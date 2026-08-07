import type {
  CrearCatalogoGastoDto,
  ActualizarCatalogoGastoDto,
} from "./catalogo-gastos.validator.js";
import { handlePrismaError } from "../../utils/prismaErrorHandler.js";
import { prisma } from "../../core/db.js";
import { Prisma } from "../../generated/prisma/client.js";

interface ListCatalogoGastosOptions {
  page: number;
  limit: number;
  search?: string;
  organizationId: string;
}

function buildTextSearchFilter(
  search: string | undefined,
): Prisma.CatalogoGastosWhereInput | null {
  if (!search?.trim()) return null;
  return {
    CGDescripcion: { contains: search, mode: "insensitive" },
  };
}

export const listCatalogoGastos = async (
  options: ListCatalogoGastosOptions,
) => {
  const { page, limit, search, organizationId } = options;

  const skip = (page - 1) * limit;
  const textSearch = buildTextSearchFilter(search);

  const conditions: Prisma.CatalogoGastosWhereInput[] = [
    { CGOrganizationId: organizationId },
  ];

  if (textSearch) conditions.push(textSearch);

  const where: Prisma.CatalogoGastosWhereInput = { AND: conditions };

  const [gastos, total] = await prisma.$transaction([
    prisma.catalogoGastos.findMany({
      where,
      skip,
      take: limit,
      orderBy: { CGDescripcion: "asc" },
    }),
    prisma.catalogoGastos.count({ where }),
  ]);

  return { gastos, total };
};

export const createCatalogoGasto = async (
  data: CrearCatalogoGastoDto,
  organizationId: string,
  usuario: string,
) => {
  return prisma.$transaction(async (tx) => {
    // Calcular el siguiente orgSecuencia disponible para la organización
    const ultimo = await tx.catalogoGastos.findFirst({
      where: { CGOrganizationId: organizationId },
      orderBy: { CGOrgSecuencia: "desc" },
    });

    const siguienteSecuencia = (ultimo?.CGOrgSecuencia || 0) + 1;

    return tx.catalogoGastos.create({
      data: {
        ...data,
        CGOrganizationId: organizationId,
        CGOrgSecuencia: siguienteSecuencia,
        usuario,
      },
    });
  });
};

export const updateCatalogoGasto = async (
  id: number,
  data: ActualizarCatalogoGastoDto,
  organizationId: string,
) => {
  const gastoActual = await prisma.catalogoGastos.findUnique({
    where: { CGId: id },
    select: { CGId: true, CGOrganizationId: true },
  });

  if (!gastoActual || gastoActual.CGOrganizationId !== organizationId) {
    throw new Error(
      "Expense catalog item not found or does not belong to the organization.",
    );
  }

  return prisma.catalogoGastos.update({
    where: { CGId: id },
    data,
  });
};

export const getCatalogoGastoBySecuencia = async (
  organizationId: string,
  orgSecuencia: number,
) => {
  return prisma.catalogoGastos.findUnique({
    where: {
      CGOrganizationId_CGOrgSecuencia: {
        CGOrganizationId: organizationId,
        CGOrgSecuencia: orgSecuencia,
      },
    },
  });
};

export const deleteCatalogoGasto = async (
  id: number,
  organizationId: string,
) => {
  const gastoActual = await prisma.catalogoGastos.findUnique({
    where: { CGId: id },
    select: { CGId: true, CGOrganizationId: true },
  });

  if (!gastoActual || gastoActual.CGOrganizationId !== organizationId) {
    throw new Error(
      "Expense catalog item not found or does not belong to the organization.",
    );
  }

  try {
    return await prisma.catalogoGastos.delete({
      where: { CGId: id },
    });
  } catch (error) {
    const errorInfo = handlePrismaError(error);
    throw new Error(errorInfo.message);
  }
};
