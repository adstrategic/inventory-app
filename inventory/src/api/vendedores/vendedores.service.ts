import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../core/db";
import { handlePrismaError } from "../../utils/prismaErrorHandler";
import {
  CrearVendedorDto,
  ActualizarVendedorDto,
  ListVendedoresQuery,
} from "./vendedores.validator";

interface ListVendedoresOptions extends ListVendedoresQuery {
  organizacionId: string;
  limit: number;
}

// ===== SERVICIOS DE LISTADO Y CONSULTA =====

/**
 * Lista todos los clientes con paginación y búsqueda
 */
export const listVendedores = async (options: ListVendedoresOptions) => {
  const { page, limit, search, organizacionId } = options;

  const skip = (page - 1) * limit;

  const where: Prisma.VendedorWhereInput = { VOrganizacionId: organizacionId };
  if (search) {
    const searchNumber = parseInt(search);
    where.OR = [
      { VNombre: { contains: search, mode: "insensitive" } },
      { VCorreo: { contains: search, mode: "insensitive" } },
      { VTelefono: { contains: search, mode: "insensitive" } },
      { VNitCedula: { contains: search, mode: "insensitive" } },
    ];
  }

  const [vendedores, total] = await prisma.$transaction([
    prisma.vendedor.findMany({
      where,
      skip,
      take: limit,
      orderBy: { VOrgSecuencia: "asc" },
    }),
    prisma.vendedor.count({ where }),
  ]);

  return { vendedores, total };
};

/**
 * Obtiene un cliente por su secuencia en la organización
 */
export const getVendedorBySecuencia = async (
  orgSecuencia: number,
  organizacionId: string
) => {
  return prisma.vendedor.findUnique({
    where: {
      VOrganizacionId_VOrgSecuencia: {
        VOrganizacionId: organizacionId,
        VOrgSecuencia: orgSecuencia,
      },
    },
  });
};

/**
 * Obtiene el siguiente número de secuencia disponible
 */
export const getSiguienteNumeroVendedor = async (
  tx: Prisma.TransactionClient,
  organizacionId: string
) => {
  const ultimoVendedor = await tx.vendedor.findFirst({
    where: { VOrganizacionId: organizacionId },
    orderBy: { VOrgSecuencia: "desc" },
  });

  return (ultimoVendedor?.VOrgSecuencia || 0) + 1;
};

// ===== CREACIÓN Y ACTUALIZACIÓN =====

/**
 * Crea un nuevo cliente
 */
export const createVendedor = async (
  data: CrearVendedorDto,
  organizacionId: string,
  usuario: string
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Validar que el NIT/Cedula no exista ya
    const vendedorExistente = await tx.vendedor.findUnique({
      where: {
        VNitCedula_VOrganizacionId: {
          VNitCedula: data.VNitCedula,
          VOrganizacionId: organizacionId,
        },
      },
    });

    if (vendedorExistente) {
      throw new Error(
        `Vendor with NIT/Cedula ${data.VNitCedula} already exists`
      );
    }

    // 2. Calcular siguiente secuencia
    const siguienteSecuencia = await getSiguienteNumeroVendedor(
      tx,
      organizacionId
    );

    // 3. Crear vendedor
    return tx.vendedor.create({
      data: {
        ...data,
        VOrganizacionId: organizacionId,
        VOrgSecuencia: siguienteSecuencia,
        usuario,
      },
    });
  });
};

/**
 * Actualiza un cliente existente
 */
export const updateVendedor = async (
  id: number,
  data: ActualizarVendedorDto,
  organizacionId: string
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Buscar cliente
    const vendedorExistente = await tx.vendedor.findUnique({
      where: {
        VId: id,
      },
    });

    if (!vendedorExistente) {
      throw new Error("Vendor not found");
    }

    // 4. Si se está actualizando NIT/Cedula, validar que no exista
    if (data.VNitCedula && data.VNitCedula !== vendedorExistente.VNitCedula) {
      const vendedorExistente = await tx.vendedor.findUnique({
        where: {
          VNitCedula_VOrganizacionId: {
            VNitCedula: data.VNitCedula,
            VOrganizacionId: organizacionId,
          },
        },
      });

      if (vendedorExistente) {
        throw new Error(
          `Vendor with NIT/Cedula ${data.VNitCedula} already exists`
        );
      }
    }

    return tx.vendedor.update({
      where: {
        VId: id,
      },
      data: data,
    });
  });
};

/**
 * Elimina un vendedor
 */
export const deleteVendedor = async (id: number, organizacionId: string) => {
  try {
    // Verificar que el vendedor existe y pertenece a la organización
    const vendedor = await prisma.vendedor.findUnique({
      where: {
        VId: id,
      },
    });

    if (!vendedor) {
      throw new Error("Vendor not found");
    }

    // Intentar eliminar
    await prisma.vendedor.delete({
      where: {
        VId: id,
      },
    });
  } catch (error) {
    const errorInfo = handlePrismaError(error);
    throw new Error(errorInfo.message);
  }
};
