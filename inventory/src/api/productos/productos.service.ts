import { CrearProductoDto, ActualizarProductoDto } from "./productos.validator";
import { handlePrismaError } from "../../utils/prismaErrorHandler";
import { prisma } from "../../core/db";
import { Prisma } from "../../generated/prisma/client";

interface ListProductosOptions {
  page: number;
  limit: number;
  search?: string;
  grupoId?: number;
  grupoNro?: number;
  unidadMedidaId?: number;
  excludeGrupoNro?: number;
  parentOnly?: boolean; // Only return products without a parent (standalone products)
  organizacionId: string;
}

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
    organizacionId,
  } = options;

  const skip = (page - 1) * limit;

  // Construcción dinámica de la cláusula WHERE
  const where: Prisma.InvcaruniWhereInput = {
    CKOrganizacionId: organizacionId,
  };

  if (search) {
    where.OR = [
      { CKDescripcion: { contains: search, mode: "insensitive" } },
      { CKOrigen: { contains: search, mode: "insensitive" } },
    ];
  }

  if (grupoId) {
    where.CKGrupoId = grupoId;
  }
  if (grupoNro) {
    // Filtrar por número de grupo específico
    where.grupo = {
      GNro: grupoNro,
    };
  } else if (excludeGrupoNro) {
    // Excluir productos de un grupo específico (solo si no se está filtrando por grupoNro)
    where.grupo = {
      GNro: { not: excludeGrupoNro },
    };
  }
  if (unidadMedidaId) {
    where.CKUnidadMedidaId = unidadMedidaId;
  }
  if (parentOnly) {
    where.CKProductoPadreId = null;
  }

  // Ejecutar ambas consultas (obtener datos y contar total) en una transacción
  const [productos, total] = await prisma.$transaction([
    prisma.invcaruni.findMany({
      where,
      skip,
      take: limit,
      orderBy: [
        {
          grupo: {
            GNro: "asc",
          },
        },
        {
          CKCodigo: "asc",
        },
      ],

      include: {
        grupo: true,
        unidadDeMedida: true,
        productoPadre: {
          select: { CKId: true, CKDescripcion: true, CKOrigen: true, CKOrgSecuencia: true }
        },
        variantes: {
          select: { CKId: true, CKDescripcion: true, CKOrigen: true, CKOrgSecuencia: true }
        },
      },
    }),
    prisma.invcaruni.count({ where }),
  ]);

  return { productos, total };
};

export const createProducto = async (
  data: CrearProductoDto,
  organizacionId: string,
  usuario: string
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
        `The unit of measure with ID ${data.CKUnidadMedidaId} does not exist.`
      );

    // 2. Validar parent product si se proporciona
    if (data.CKProductoPadreId) {
      const parentProduct = await tx.invcaruni.findUnique({
        where: { CKId: data.CKProductoPadreId },
        select: { CKId: true, CKOrganizacionId: true, CKProductoPadreId: true },
      });

      if (!parentProduct) {
        throw new Error(`The parent product with ID ${data.CKProductoPadreId} does not exist.`);
      }

      if (parentProduct.CKOrganizacionId !== organizacionId) {
        throw new Error("The parent product does not belong to the same organization.");
      }

      // Prevenir referencias circulares: el parent no puede ser una variante
      if (parentProduct.CKProductoPadreId) {
        throw new Error("Cannot assign a variant product as parent. Only standalone products can be parents.");
      }
    }

    if (data.CKExento) {
      data.CKIva = 0;
    }

    if (data.CKPorcenMargenTopeDesc > 0 && data.CKTopeDescuento > 0) {
      throw new Error(
        "The discount limit must be assigned as percentage or value, not both."
      );
    }

    // 3. Calcular el siguiente CKCodigo POR CKGrupo disponible (lógica de TRAER-CODIGO)
    const ultimoProducto = await tx.invcaruni.findFirst({
      where: { CKGrupoId: data.CKGrupoId, CKOrganizacionId: organizacionId },
      orderBy: { CKCodigo: "desc" },
    });

    const siguienteCodigo = ultimoProducto
      ? Number(ultimoProducto.CKCodigo) + 1
      : 1;

    // 4. Calcular el siguiente orgSecuencia disponible
    const ultimoSecuencial = await tx.invcaruni.findFirst({
      where: { CKOrganizacionId: organizacionId },
      orderBy: { CKOrgSecuencia: "desc" },
    });

    const siguienteSecuencial = (ultimoSecuencial?.CKOrgSecuencia || 0) + 1;

    // 5. Crear el nuevo producto con el código calculado
    return tx.invcaruni.create({
      data: {
        ...data,
        CKCodigo: siguienteCodigo, // Asignamos el código inferido
        CKOrganizacionId: organizacionId,
        CKOrgSecuencia: siguienteSecuencial,
        usuario,
      },
    });
  });
};

export const updateProducto = async (
  id: number,
  data: ActualizarProductoDto,
  organizacionId: string
) => {
  const productoActual = await prisma.invcaruni.findUnique({
    where: { CKId: id },
    select: {
      CKId: true,
      CKOrganizacionId: true,
      CKGrupoId: true,
      CKUnidadMedidaId: true,
      CKProductoPadreId: true,
    },
  });

  if (!productoActual || productoActual.CKOrganizacionId !== organizacionId) {
    throw new Error(
      "Product not found or does not belong to the organization."
    );
  }

  if (data.CKPorcenMargenTopeDesc && data.CKTopeDescuento) {
    throw new Error(
      "The discount limit must be assigned as percentage or value, not both."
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
        select: { CKId: true, CKOrganizacionId: true, CKProductoPadreId: true },
      });

      if (!parentProduct) {
        throw new Error(`The parent product with ID ${data.CKProductoPadreId} does not exist.`);
      }

      if (parentProduct.CKOrganizacionId !== organizacionId) {
        throw new Error("The parent product does not belong to the same organization.");
      }

      // Prevenir referencias circulares
      if (parentProduct.CKProductoPadreId) {
        throw new Error("Cannot assign a variant product as parent. Only standalone products can be parents.");
      }

      // Prevenir que un producto con variantes se convierta en variante
      const existingVariants = await prisma.invcaruni.count({
        where: { CKProductoPadreId: id },
      });

      if (existingVariants > 0) {
        throw new Error("Cannot convert a product with variants into a variant. Remove all variants first.");
      }
    }
  }

  return prisma.invcaruni.update({
    where: { CKId: id },
    data,
  });
};

export const getProductoBySecuencia = async (
  organizacionId: string,
  orgSecuencia: number
) => {
  return prisma.invcaruni.findUnique({
    where: {
      CKOrganizacionId_CKOrgSecuencia: {
        CKOrganizacionId: organizacionId,
        CKOrgSecuencia: orgSecuencia,
      },
    },
    include: {
      grupo: true,
      unidadDeMedida: true,
      productoPadre: {
        select: { CKId: true, CKDescripcion: true, CKOrigen: true, CKOrgSecuencia: true }
      },
      variantes: {
        select: { CKId: true, CKDescripcion: true, CKOrigen: true, CKOrgSecuencia: true }
      },
    },
  });
};

export const getProductVariants = async (
  productoId: number,
  organizacionId: string
) => {
  const producto = await prisma.invcaruni.findUnique({
    where: { CKId: productoId },
    select: { CKOrganizacionId: true },
  });

  if (!producto || producto.CKOrganizacionId !== organizacionId) {
    throw new Error("Product not found or does not belong to the organization.");
  }

  return prisma.invcaruni.findMany({
    where: {
      CKProductoPadreId: productoId,
      CKOrganizacionId: organizacionId,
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

export const deleteProducto = async (id: number, organizacionId: string) => {
  try {
    return await prisma.invcaruni.delete({
      where: { CKId: id },
    });
  } catch (error) {
    const errorInfo = handlePrismaError(error);
    throw new Error(errorInfo.message);
  }
};
