import type {
  CrearProveedorDto,
  ActualizarProveedorDto,
} from "./proveedores.validator.js";
import activarCiudad from "../../utils/activarCiudad.js";
import { verificarYDesactivarCiudad } from "../locations/locations.service.js";
import { handlePrismaError } from "../../utils/prismaErrorHandler.js";
import { prisma } from "../../core/db.js";
import { Prisma } from "../../generated/prisma/client.js";

const proveedorCiudadInclude = {
  ciudad: {
    include: {
      estado: {
        include: {
          pais: true,
        },
      },
    },
  },
} satisfies Prisma.MprovedInclude;

type ProveedorSortBy =
  | "MPFechaCreado"
  | "MPResponsable"
  | "MPDescripcion"
  | "country"
  | "MPTelefono1"
  | "MPCorreo1";

const buildProveedorOrderBy = (
  sortBy: ProveedorSortBy = "MPFechaCreado",
  sortOrder: Prisma.SortOrder = "desc",
): Prisma.MprovedOrderByWithRelationInput[] => {
  const tiebreaker: Prisma.MprovedOrderByWithRelationInput = { MPId: "desc" };

  switch (sortBy) {
    case "country":
      return [
        { ciudad: { estado: { pais: { nombre: sortOrder } } } },
        tiebreaker,
      ];
    case "MPFechaCreado":
    case "MPResponsable":
    case "MPDescripcion":
    case "MPTelefono1":
    case "MPCorreo1":
      return [{ [sortBy]: sortOrder }, tiebreaker];
    default:
      return [{ MPFechaCreado: "desc" }, tiebreaker];
  }
};

/**
 * Obtiene una lista paginada y filtrada de proveedores.
 * Lógica extraída de tu endpoint GET /.
 */
export const listProveedores = async (options: {
  page: number;
  limit: number;
  search?: string;
  sortBy?: ProveedorSortBy;
  sortOrder?: Prisma.SortOrder;
  organizationId: string;
}) => {
  const { page, limit, organizationId, search, sortBy, sortOrder } = options;

  const skip = (page - 1) * limit;
  const where: Prisma.MprovedWhereInput = search
    ? {
        MPOrganizationId: organizationId,
        OR: [
          { MPDescripcion: { contains: search, mode: "insensitive" as const } },
          { MPResponsable: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : { MPOrganizationId: organizationId };

  const [proveedores, total] = await prisma.$transaction([
    prisma.mproved.findMany({
      where,
      include: proveedorCiudadInclude,
      skip,
      take: limit,
      orderBy: buildProveedorOrderBy(sortBy, sortOrder),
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
  organizationId: string,
) => {
  return prisma.mproved.findUnique({
    where: {
      MPOrganizationId_MPOrgSecuencia: {
        MPOrganizationId: organizationId,
        MPOrgSecuencia: orgSecuencia,
      },
    },
    include: proveedorCiudadInclude,
  });
};

// /**
//  * Crea un nuevo proveedor.
//  * Lógica extraída de tu endpoint POST.
//  */
// export const createProveedor = async (
//   data: CrearProveedorDto,
//   organizationId: string,
//   usuario: string,
// ) => {
//   return prisma.$transaction(async (tx) => {
//     // Verificar que la ciudad existe
//     const ciudad = await tx.ciudad.findUnique({
//       where: { id: data.MPCiudadId },
//     });
//     if (!ciudad) {
//       throw new Error("The specified city does not exist.");
//     }

//     // Verificar si el proveedor ya existe para esta organización
//     const proveedorExistente = await tx.mproved.findUnique({
//       where: {
//         MPNro_MPOrganizationId: {
//           MPNro: data.MPNro,
//           MPOrganizationId: organizationId,
//         },
//       },
//     });

//     if (proveedorExistente) {
//       throw new Error(`The supplier with NIT ${data.MPNro} already exists.`);
//     }

//     // 1. Calcular el siguiente orgSecuencia disponible
//     const ultimoSecuencial = await tx.mproved.findFirst({
//       where: { MPOrganizationId: organizationId },
//       orderBy: { MPOrgSecuencia: "desc" },
//     });

//     const siguienteSecuencial = (ultimoSecuencial?.MPOrgSecuencia || 0) + 1;

//     const nuevoProveedor = await tx.mproved.create({
//       data: {
//         ...data,
//         MPOrganizationId: organizationId,
//         usuario: usuario,
//         MPOrgSecuencia: siguienteSecuencial,
//       },
//     });

//     // Activar la ciudad dentro de la misma transacción
//     await activarCiudad(nuevoProveedor.MPCiudadId, organizationId, tx);

//     return nuevoProveedor;
//   });
// };
/**
 * Creates a customer inside an existing transaction (e.g. client invite flow).
 */
export const createProveedorWithinTransaction = async (
  tx: Prisma.TransactionClient,
  data: CrearProveedorDto,
  organizationId: string,
  usuario: string,
) => {
  const ciudad = await tx.ciudad.findUnique({
    where: { id: data.MPCiudadId },
  });
  if (!ciudad) {
    throw new Error("City not found");
  }

  const proveedorExistente = await tx.mproved.findUnique({
    where: {
      MPNro_MPOrganizationId: {
        MPNro: data.MPNro,
        MPOrganizationId: organizationId,
      },
    },
  });

  if (proveedorExistente) {
    throw new Error(`Supplier with NIT ${data.MPNro} already exists`);
  }

  const ultimo = await tx.mproved.findFirst({
    where: { MPOrganizationId: organizationId },
    orderBy: { MPOrgSecuencia: "desc" },
  });
  const siguienteSecuencia = (ultimo?.MPOrgSecuencia ?? 0) + 1;

  return tx.mproved.create({
    data: {
      ...data,
      MPOrganizationId: organizationId,
      MPOrgSecuencia: siguienteSecuencia,
      MPNro: data.MPNro,
      MPDescripcion: data.MPDescripcion,
      MPResponsable: data.MPResponsable,
      MPDireccion: data.MPDireccion,
      MPTelefono1: data.MPTelefono1,
      MPTelefono2: data.MPTelefono2 || null,
      MPCorreo1: data.MPCorreo1,
      MPCorreo2: data.MPCorreo2 || null,
      MPRetencion: data.MPRetencion,
      MPFechaCreado: new Date(),
      usuario,
    },
    include: proveedorCiudadInclude,
  });
};

/**
 * Crea un nuevo cliente
 */
export const createProveedor = async (
  data: CrearProveedorDto,
  organizationId: string,
  usuario: string,
) => {
  return prisma.$transaction((tx) =>
    createProveedorWithinTransaction(tx, data, organizationId, usuario),
  );
};

/**
 * Actualiza un proveedor existente.
 * Lógica extraída de tu endpoint PUT.
 */
export const updateProveedor = async (
  id: number,
  data: ActualizarProveedorDto,
  organizationId: string,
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
      await verificarYDesactivarCiudad(proveedor.MPCiudadId, organizationId);
      await activarCiudad(data.MPCiudadId, organizationId);
    }
  }

  return prisma.mproved.update({
    where: { MPId: id },
    data,
    include: proveedorCiudadInclude,
  });
};

/**
 * Elimina un proveedor.
 * Lógica extraída de tu endpoint DELETE.
 */
export const deleteProveedor = async (id: number, organizationId: string) => {
  try {
    const deletedProveedor = await prisma.mproved.delete({
      where: { MPId: id },
    });

    // await verificarYDesactivarCiudad(
    //   deletedProveedor.MPCiudadId,
    //   organizationId
    // );

    return deletedProveedor;
  } catch (error) {
    const errorInfo = handlePrismaError(error);
    throw new Error(errorInfo.message);
  }
};
