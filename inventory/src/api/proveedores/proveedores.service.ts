import {
  CrearProveedorDto,
  ActualizarProveedorDto,
} from "./proveedores.validator";
import activarCiudad from "../../utils/activarCiudad";
import { verificarYDesactivarCiudad } from "../locations/locations.service";
import { handlePrismaError } from "../../utils/prismaErrorHandler";
import { prisma } from "../../core/db";
import { Prisma } from "../../generated/prisma/client";

/**
 * Obtiene una lista paginada y filtrada de proveedores.
 * Lógica extraída de tu endpoint GET /.
 */
export const listProveedores = async (options: {
  page: number;
  limit: number;
  search?: string;
  organizacionId: string;
}) => {
  const { page, limit, organizacionId, search } = options;

  const skip = (page - 1) * limit;
  const where: Prisma.MprovedWhereInput = search
    ? {
        MPOrganizacionId: organizacionId,
        OR: [
          { MPDescripcion: { contains: search, mode: "insensitive" as const } },
          { MPResponsable: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : { MPOrganizacionId: organizacionId };

  const [proveedores, total] = await prisma.$transaction([
    prisma.mproved.findMany({
      where,
      include: {
        ciudad: {
          include: {
            estado: {
              include: {
                pais: true,
              },
            },
          },
        },
      },
      skip,
      take: limit,
    }),
    prisma.mproved.count({ where }),
  ]);

  return {
    proveedores,
    total,
  };
};

/**
 * Obtiene un proveedor por su Nro/NIT.
 */
export const getProveedorBySecuencia = async (
  orgSecuencia: number,
  organizacionId: string
) => {
  return prisma.mproved.findUnique({
    where: {
      MPOrganizacionId_MPOrgSecuencia: {
        MPOrganizacionId: organizacionId,
        MPOrgSecuencia: orgSecuencia,
      },
    },
    include: {
      ciudad: { include: { estado: { include: { pais: true } } } },
    },
  });
};

/**
 * Crea un nuevo proveedor.
 * Lógica extraída de tu endpoint POST.
 */
export const createProveedor = async (
  data: CrearProveedorDto,
  organizacionId: string,
  usuario: string
) => {
  return prisma.$transaction(async (tx) => {
    // Verificar que la ciudad existe
    const ciudad = await tx.ciudad.findUnique({
      where: { id: data.MPCiudadId },
    });
    if (!ciudad) {
      throw new Error("The specified city does not exist.");
    }

    // Verificar si el proveedor ya existe para esta organización
    const proveedorExistente = await tx.mproved.findUnique({
      where: {
        MPNro_MPOrganizacionId: {
          MPNro: data.MPNro,
          MPOrganizacionId: organizacionId,
        },
      },
    });

    if (proveedorExistente) {
      throw new Error(`The supplier with NIT ${data.MPNro} already exists.`);
    }

    // 1. Calcular el siguiente orgSecuencia disponible
    const ultimoSecuencial = await tx.mproved.findFirst({
      where: { MPOrganizacionId: organizacionId },
      orderBy: { MPOrgSecuencia: "desc" },
    });

    const siguienteSecuencial = (ultimoSecuencial?.MPOrgSecuencia || 0) + 1;

    const nuevoProveedor = await tx.mproved.create({
      data: {
        ...data,
        MPOrganizacionId: organizacionId,
        usuario: usuario,
        MPOrgSecuencia: siguienteSecuencial,
      },
    });

    // Activar la ciudad dentro de la misma transacción
    await activarCiudad(nuevoProveedor.MPCiudadId, organizacionId, tx);

    return nuevoProveedor;
  });
};

/**
 * Actualiza un proveedor existente.
 * Lógica extraída de tu endpoint PUT.
 */
export const updateProveedor = async (
  id: number,
  data: ActualizarProveedorDto,
  organizacionId: string
) => {
  const proveedor = await prisma.mproved.findUnique({
    where: { MPId: id },
  });
  if (!proveedor) {
    throw new Error("The supplier does not exist.");
  }

  // Si se actualiza la ciudad, verificar que existe
  if (data.MPCiudadId) {
    const ciudad = await prisma.ciudad.findUnique({
      where: { id: data.MPCiudadId },
    });
    if (!ciudad) {
      throw new Error("The specified city does not exist.");
    }

    if (proveedor.MPCiudadId !== data.MPCiudadId) {
      await verificarYDesactivarCiudad(proveedor.MPCiudadId, organizacionId);
      await activarCiudad(data.MPCiudadId, organizacionId);
    }
  }

  return prisma.mproved.update({
    where: { MPId: id },
    data,
    include: { ciudad: true }, // Incluir datos de la ciudad en la respuesta
  });
};

/**
 * Elimina un proveedor.
 * Lógica extraída de tu endpoint DELETE.
 */
export const deleteProveedor = async (id: number, organizacionId: string) => {
  try {
    const deletedProveedor = await prisma.mproved.delete({
      where: { MPId: id },
    });

    // await verificarYDesactivarCiudad(
    //   deletedProveedor.MPCiudadId,
    //   organizacionId
    // );

    return deletedProveedor;
  } catch (error) {
    const errorInfo = handlePrismaError(error);
    throw new Error(errorInfo.message);
  }
};
