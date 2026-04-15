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
  unidadMedidaId?: number;
  excludeGrupoNro?: number;
  parentOnly?: boolean; // Only return products without a parent (standalone products)
  organizationId: string;
}

const variantRefSelect = {
  CKId: true,
  CKDescripcion: true,
  CKOrigen: true,
  CKOrgSecuencia: true,
} as const;

const listRowInclude = {
  grupo: true,
  unidadDeMedida: true,
  productoPadre: {
    select: variantRefSelect,
  },
  variantes: {
    select: variantRefSelect,
  },
} satisfies Prisma.InvcaruniInclude;

/** Full rows for variant lines under a parent (same shape as a flat list item). */
const variantRowInclude = {
  grupo: true,
  unidadDeMedida: true,
  productoPadre: {
    select: variantRefSelect,
  },
  variantes: {
    select: variantRefSelect,
  },
} satisfies Prisma.InvcaruniInclude;

const parentRootsGroupedInclude = {
  grupo: true,
  unidadDeMedida: true,
  productoPadre: {
    select: variantRefSelect,
  },
  variantes: {
    orderBy: { CKCodigo: "asc" as const },
    include: variantRowInclude,
  },
} satisfies Prisma.InvcaruniInclude;

function buildTextSearchFilter(
  search: string | undefined,
): Prisma.InvcaruniWhereInput | null {
  if (!search?.trim()) return null;
  return {
    OR: [
      { CKDescripcion: { contains: search, mode: "insensitive" } },
      { CKOrigen: { contains: search, mode: "insensitive" } },
    ],
  };
}

/**
 * Lista paginada: sin `parentOnly`, pagina por productos raíz (sin padre) y devuelve
 * cada familia como [padre, ...variantes ordenadas por CKCodigo], manteniendo el
 * orden global por grupo y código del padre. `limit` es número de padres por página;
 * la respuesta puede tener más filas si hay variantes.
 */
export const listProductos = async (options: ListProductosOptions) => {
  const {
    page,
    limit,
    search,
    grupoId,
    grupoNro,
    unidadMedidaId,
    excludeGrupoNro,
    parentOnly,
    organizationId,
  } = options;

  const skip = (page - 1) * limit;
  const textSearch = buildTextSearchFilter(search);

  if (parentOnly) {
    const where: Prisma.InvcaruniWhereInput = {
      CKOrganizationId: organizationId,
      CKProductoPadreId: null,
    };

    if (textSearch) {
      where.AND = [textSearch];
    }

    if (grupoId) {
      where.CKGrupoId = grupoId;
    }
    if (grupoNro) {
      where.grupo = { GNro: grupoNro };
    } else if (excludeGrupoNro) {
      where.grupo = { GNro: { not: excludeGrupoNro } };
    }
    if (unidadMedidaId) {
      where.CKUnidadMedidaId = unidadMedidaId;
    }

    const [productos, total] = await prisma.$transaction([
      prisma.invcaruni.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { grupo: { GNro: "asc" } },
          { CKCodigo: "asc" },
        ],
        include: listRowInclude,
      }),
      prisma.invcaruni.count({ where }),
    ]);

    return { productos, total };
  }

  const rootConditions: Prisma.InvcaruniWhereInput[] = [
    { CKOrganizationId: organizationId },
    { CKProductoPadreId: null },
  ];

  if (grupoId) {
    rootConditions.push({ CKGrupoId: grupoId });
  }
  if (grupoNro) {
    rootConditions.push({ grupo: { GNro: grupoNro } });
  } else if (excludeGrupoNro) {
    rootConditions.push({ grupo: { GNro: { not: excludeGrupoNro } } });
  }

  if (unidadMedidaId) {
    rootConditions.push({
      OR: [
        { CKUnidadMedidaId: unidadMedidaId },
        {
          variantes: {
            some: { CKUnidadMedidaId: unidadMedidaId },
          },
        },
      ],
    });
  }

  if (textSearch) {
    rootConditions.push({
      OR: [textSearch, { variantes: { some: textSearch } }],
    });
  }

  const whereRoot: Prisma.InvcaruniWhereInput = { AND: rootConditions };

  const [roots, total] = await prisma.$transaction([
    prisma.invcaruni.findMany({
      where: whereRoot,
      skip,
      take: limit,
      orderBy: [
        { grupo: { GNro: "asc" } },
        { CKCodigo: "asc" },
      ],
      include: parentRootsGroupedInclude,
    }),
    prisma.invcaruni.count({ where: whereRoot }),
  ]);

  const productos = roots.flatMap((parent) => {
    const { variantes: variantRows, ...parentFields } = parent;
    const variantRefs = variantRows.map((v) => ({
      CKId: v.CKId,
      CKDescripcion: v.CKDescripcion,
      CKOrigen: v.CKOrigen,
      CKOrgSecuencia: v.CKOrgSecuencia,
    }));
    const parentRow = {
      ...parentFields,
      variantes: variantRefs,
    };
    return [parentRow, ...variantRows];
  });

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

    // 2. Validar parent product si se proporciona
    if (data.CKProductoPadreId) {
      const parentProduct = await tx.invcaruni.findUnique({
        where: { CKId: data.CKProductoPadreId },
        select: { CKId: true, CKOrganizationId: true, CKProductoPadreId: true },
      });

      if (!parentProduct) {
        throw new Error(
          `The parent product with ID ${data.CKProductoPadreId} does not exist.`,
        );
      }

      if (parentProduct.CKOrganizationId !== organizationId) {
        throw new Error(
          "The parent product does not belong to the same organization.",
        );
      }

      // Prevenir referencias circulares: el parent no puede ser una variante
      if (parentProduct.CKProductoPadreId) {
        throw new Error(
          "Cannot assign a variant product as parent. Only standalone products can be parents.",
        );
      }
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
      CKProductoPadreId: true,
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

  // Validar parent product si se está actualizando
  if (data.CKProductoPadreId !== undefined) {
    if (data.CKProductoPadreId === id) {
      throw new Error("A product cannot be its own parent.");
    }

    if (data.CKProductoPadreId !== null) {
      const parentProduct = await prisma.invcaruni.findUnique({
        where: { CKId: data.CKProductoPadreId },
        select: { CKId: true, CKOrganizationId: true, CKProductoPadreId: true },
      });

      if (!parentProduct) {
        throw new Error(
          `The parent product with ID ${data.CKProductoPadreId} does not exist.`,
        );
      }

      if (parentProduct.CKOrganizationId !== organizationId) {
        throw new Error(
          "The parent product does not belong to the same organization.",
        );
      }

      // Prevenir referencias circulares
      if (parentProduct.CKProductoPadreId) {
        throw new Error(
          "Cannot assign a variant product as parent. Only standalone products can be parents.",
        );
      }

      // Prevenir que un producto con variantes se convierta en variante
      const existingVariants = await prisma.invcaruni.count({
        where: { CKProductoPadreId: id },
      });

      if (existingVariants > 0) {
        throw new Error(
          "Cannot convert a product with variants into a variant. Remove all variants first.",
        );
      }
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
    include: {
      grupo: true,
      unidadDeMedida: true,
      productoPadre: {
        select: {
          CKId: true,
          CKDescripcion: true,
          CKOrigen: true,
          CKOrgSecuencia: true,
        },
      },
      variantes: {
        select: {
          CKId: true,
          CKDescripcion: true,
          CKOrigen: true,
          CKOrgSecuencia: true,
        },
      },
    },
  });
};

export const getProductVariants = async (
  productoId: number,
  organizationId: string,
) => {
  const producto = await prisma.invcaruni.findUnique({
    where: { CKId: productoId },
    select: { CKOrganizationId: true },
  });

  if (!producto || producto.CKOrganizationId !== organizationId) {
    throw new Error(
      "Product not found or does not belong to the organization.",
    );
  }

  return prisma.invcaruni.findMany({
    where: {
      CKProductoPadreId: productoId,
      CKOrganizationId: organizationId,
    },
    select: {
      CKId: true,
      CKDescripcion: true,
      CKOrigen: true,
      CKCodigo: true,
      CKOrgSecuencia: true,
    },
    orderBy: { CKCodigo: "asc" },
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
