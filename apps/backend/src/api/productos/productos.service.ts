import type {
  CrearProductoDto,
  ActualizarProductoDto,
} from "./productos.validator.js";
import { handlePrismaError } from "../../utils/prismaErrorHandler.js";
import { prisma } from "../../core/db.js";
import { Prisma } from "../../generated/prisma/client.js";

interface ListProductosOptions {
  page: number;
  limit: number;
  search?: string;
  grupoId?: number;
  grupoNro?: number;
  paisId?: number;
  unidadMedidaId?: number;
  excludeGrupoNro?: number;
  groupByDescription?: boolean;
  organizationId: string;
}

const productoInclude = {
  grupo: true,
  unidadDeMedida: true,
  origenPais: {
    select: {
      id: true,
      nombre: true,
    },
  },
} satisfies Prisma.InvcaruniInclude;

function buildTextSearchFilter(
  search: string | undefined,
): Prisma.InvcaruniWhereInput | null {
  if (!search?.trim()) return null;
  return {
    OR: [
      { CKDescripcion: { contains: search, mode: "insensitive" } },
      {
        origenPais: {
          is: {
            nombre: { contains: search, mode: "insensitive" },
          },
        },
      },
    ],
  };
}

export const listProductos = async (options: ListProductosOptions) => {
  const {
    page,
    limit,
    search,
    grupoId,
    grupoNro,
    paisId,
    unidadMedidaId,
    excludeGrupoNro,
    groupByDescription = false,
    organizationId,
  } = options;

  const skip = (page - 1) * limit;
  const textSearch = buildTextSearchFilter(search);

  const conditions: Prisma.InvcaruniWhereInput[] = [
    { CKOrganizationId: organizationId },
  ];

  if (textSearch) conditions.push(textSearch);
  if (grupoId) conditions.push({ CKGrupoId: grupoId });
  if (grupoNro) {
    conditions.push({ grupo: { GNro: grupoNro } });
  } else if (excludeGrupoNro) {
    conditions.push({ grupo: { GNro: { not: excludeGrupoNro } } });
  }
  if (paisId) conditions.push({ CKOrigenId: paisId });
  if (unidadMedidaId) conditions.push({ CKUnidadMedidaId: unidadMedidaId });

  const where: Prisma.InvcaruniWhereInput = { AND: conditions };

  if (groupByDescription) {
    const [productos, grupos] = await prisma.$transaction([
      prisma.invcaruni.findMany({
        where,
        distinct: ["CKDescripcion"],
        orderBy: [{ CKDescripcion: "asc" }, { CKId: "asc" }],
        skip,
        take: limit,
        include: productoInclude,
      }),
      prisma.invcaruni.groupBy({
        by: ["CKDescripcion"],
        where,
        orderBy: { CKDescripcion: "asc" },
      }),
    ]);
    return { productos, total: grupos.length };
  }

  const [productos, total] = await prisma.$transaction([
    prisma.invcaruni.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ grupo: { GNro: "asc" } }, { CKCodigo: "asc" }],
      include: productoInclude,
    }),
    prisma.invcaruni.count({ where }),
  ]);

  return { productos, total };
};

export const createProducto = async (
  data: CrearProductoDto,
  organizationId: string,
  usuario: string,
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Validar que las entidades relacionadas existan
    const grupo = await tx.invgrupos.findUnique({
      where: { GId: data.CKGrupoId },
    });
    if (!grupo)
      throw new Error(`The group with ID ${data.CKGrupoId} does not exist.`);

    const unidad = await tx.unidadMedida.findUnique({
      where: { UMId: data.CKUnidadMedidaId },
    });
    if (!unidad)
      throw new Error(
        `The unit of measure with ID ${data.CKUnidadMedidaId} does not exist.`,
      );

    const pais = await tx.pais.findUnique({
      where: { id: data.CKOrigenId },
      select: { id: true },
    });
    if (!pais) {
      throw new Error(`The country with ID ${data.CKOrigenId} does not exist.`);
    }

    if (data.CKExento) {
      data.CKIva = 0;
    }

    if (data.CKPorcenMargenTopeDesc > 0 && data.CKTopeDescuento > 0) {
      throw new Error(
        "The discount limit must be assigned as percentage or value, not both.",
      );
    }

    // 3. Calcular el siguiente CKCodigo POR CKGrupo disponible (lógica de TRAER-CODIGO)
    const ultimoProducto = await tx.invcaruni.findFirst({
      where: { CKGrupoId: data.CKGrupoId, CKOrganizationId: organizationId },
      orderBy: { CKCodigo: "desc" },
    });

    const siguienteCodigo = ultimoProducto
      ? Number(ultimoProducto.CKCodigo) + 1
      : 1;

    // 4. Calcular el siguiente orgSecuencia disponible
    const ultimoSecuencial = await tx.invcaruni.findFirst({
      where: { CKOrganizationId: organizationId },
      orderBy: { CKOrgSecuencia: "desc" },
    });

    const siguienteSecuencial = (ultimoSecuencial?.CKOrgSecuencia || 0) + 1;

    // 5. Crear el nuevo producto con el código calculado
    return tx.invcaruni.create({
      data: {
        ...data,
        CKCodigo: siguienteCodigo, // Asignamos el código inferido
        CKOrganizationId: organizationId,
        CKOrgSecuencia: siguienteSecuencial,
        usuario,
      },
    });
  });
};

export const updateProducto = async (
  id: number,
  data: ActualizarProductoDto,
  organizationId: string,
) => {
  const productoActual = await prisma.invcaruni.findUnique({
    where: { CKId: id },
    select: {
      CKId: true,
      CKOrganizationId: true,
      CKGrupoId: true,
      CKUnidadMedidaId: true,
    },
  });

  if (!productoActual || productoActual.CKOrganizationId !== organizationId) {
    throw new Error(
      "Product not found or does not belong to the organization.",
    );
  }

  if (data.CKPorcenMargenTopeDesc && data.CKTopeDescuento) {
    throw new Error(
      "The discount limit must be assigned as percentage or value, not both.",
    );
  }

  if (data.CKExento) {
    data.CKIva = 0;
  }

  if (data.CKGrupoId && data.CKGrupoId !== productoActual.CKGrupoId) {
    throw new Error("You cannot change the group of a product.");
  }

  if (
    data.CKUnidadMedidaId &&
    data.CKUnidadMedidaId !== productoActual.CKUnidadMedidaId
  ) {
    throw new Error("You cannot change the unit of measure of a product.");
  }

  if (data.CKOrigenId) {
    const pais = await prisma.pais.findUnique({
      where: { id: data.CKOrigenId },
      select: { id: true },
    });
    if (!pais) {
      throw new Error(`The country with ID ${data.CKOrigenId} does not exist.`);
    }
  }

  return prisma.invcaruni.update({
    where: { CKId: id },
    data,
  });
};

export const getProductoBySecuencia = async (
  organizationId: string,
  orgSecuencia: number,
) => {
  return prisma.invcaruni.findUnique({
    where: {
      CKOrganizationId_CKOrgSecuencia: {
        CKOrganizationId: organizationId,
        CKOrgSecuencia: orgSecuencia,
      },
    },
    include: productoInclude,
  });
};

export const deleteProducto = async (id: number, organizationId: string) => {
  try {
    return await prisma.invcaruni.delete({
      where: { CKId: id },
    });
  } catch (error) {
    const errorInfo = handlePrismaError(error);
    throw new Error(errorInfo.message);
  }
};
