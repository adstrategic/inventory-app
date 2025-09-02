import { CrearProductoDto, ActualizarProductoDto } from "./productos.validator";
import { prisma } from "../../server";
import { handlePrismaError } from "../../utils/prismaErrorHandler";
import { Prisma } from "@prisma/client";

interface ListProductosOptions {
  page: number;
  limit: number;
  search?: string;
  grupoId?: number;
  unidadMedidaId?: number;
  organizacionId: string;
}

export const listProductos = async (options: ListProductosOptions) => {
  const { page, limit, search, grupoId, unidadMedidaId, organizacionId } =
    options;

  const skip = (page - 1) * limit;

  // Construcción dinámica de la cláusula WHERE
  const where: Prisma.InvcaruniWhereInput = {
    CKOrganizacionId: organizacionId,
  };

  if (search) {
    where.OR = [
      { CKDescripcion: { contains: search, mode: "insensitive" } },
      { CKReferencia: { contains: search, mode: "insensitive" } },
    ];
  }

  if (grupoId) {
    where.CKGrupoId = grupoId;
  }
  if (unidadMedidaId) {
    where.CKUnidadMedidaId = unidadMedidaId;
  }

  // Ejecutar ambas consultas (obtener datos y contar total) en una transacción
  const [productos, total] = await prisma.$transaction([
    prisma.invcaruni.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        CKDescripcion: "asc",
      },
      include: {
        grupo: true,
        unidadDeMedida: true,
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

    if (data.CKExento && data.CKIva !== 0) {
      throw new Error("The product cannot be exempt and have VAT.");
    }

    if (data.CKPorcenMargenTopeDesc > 0 && data.CKTopeDescuento > 0) {
      throw new Error(
        "The discount limit must be assigned as percentage or value, not both."
      );
    }

    // 2. Calcular el siguiente CKCodigo POR CKGrupo disponible (lógica de TRAER-CODIGO)
    const ultimoProducto = await tx.invcaruni.findFirst({
      where: { CKGrupoId: data.CKGrupoId, CKOrganizacionId: organizacionId },
      orderBy: { CKCodigo: "desc" },
    });

    const siguienteCodigo = ultimoProducto
      ? Number(ultimoProducto.CKCodigo) + 1
      : 1;

    // 3. Calcular el siguiente orgSecuencia disponible
    const ultimoSecuencial = await tx.invcaruni.findFirst({
      where: { CKOrganizacionId: organizacionId },
      orderBy: { CKOrgSecuencia: "desc" },
    });

    const siguienteSecuencial = (ultimoSecuencial?.CKOrgSecuencia || 0) + 1;

    // 3. Crear el nuevo producto con el código calculado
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

  if (data.CKExento && data.CKIva !== 0) {
    throw new Error("The product cannot be exempt and have VAT.");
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

  return prisma.invcaruni.update({
    where: { CKId: id },
    data,
  });
};

export const findProductoBySecuencia = async (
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
    include: { grupo: true, unidadDeMedida: true },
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
