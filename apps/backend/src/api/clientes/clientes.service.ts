import { prisma } from "../../core/db.js";
import { Prisma } from "../../generated/prisma/client.js";
import { handlePrismaError } from "../../utils/prismaErrorHandler.js";
import type {
  CrearClienteDto,
  ActualizarClienteDto,
  ListClientesQuery,
} from "./clientes.validator.js";

interface ListClientesOptions extends ListClientesQuery {
  organizationId: string;
  limit: number;
}

type ClienteSortBy =
  | "CFechaIngreso"
  | "CRazonSocial"
  | "CNombreCliente"
  | "CNitCedula"
  | "city"
  | "CTelefono1"
  | "CCorreo1";

const buildClienteOrderBy = (
  sortBy: ClienteSortBy = "CFechaIngreso",
  sortOrder: Prisma.SortOrder = "desc",
): Prisma.CltemaeOrderByWithRelationInput[] => {
  const tiebreaker: Prisma.CltemaeOrderByWithRelationInput = { CId: "desc" };

  switch (sortBy) {
    case "city":
      return [{ ciudad: { nombre: sortOrder } }, tiebreaker];
    case "CFechaIngreso":
    case "CRazonSocial":
    case "CNombreCliente":
    case "CNitCedula":
    case "CTelefono1":
    case "CCorreo1":
      return [{ [sortBy]: sortOrder }, tiebreaker];
    default:
      return [{ CFechaIngreso: "desc" }, tiebreaker];
  }
};

// ===== SERVICIOS DE LISTADO Y CONSULTA =====

/**
 * Lista todos los clientes con paginación y búsqueda
 */
export const listClientes = async (options: ListClientesOptions) => {
  const { page, limit, search, organizationId, sortBy, sortOrder } = options;

  const skip = (page - 1) * limit;

  const where: Prisma.CltemaeWhereInput = { COrganizationId: organizationId };
  if (search) {
    const searchNumber = parseInt(search);
    const isNumber = !isNaN(searchNumber);
    where.OR = [
      { CNitCedula: { contains: search, mode: "insensitive" } },
      { CRazonSocial: { contains: search, mode: "insensitive" } },
      { CNombreCliente: { contains: search, mode: "insensitive" } },
    ];
  }

  const [clientes, total] = await prisma.$transaction([
    prisma.cltemae.findMany({
      where,
      skip,
      take: limit,
      orderBy: buildClienteOrderBy(sortBy, sortOrder),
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
        vendedor: true,
      },
    }),
    prisma.cltemae.count({ where }),
  ]);

  // // Convertir BigInt a string para serialización JSON
  // const clientes = clientesRaw.map((cliente) => ({
  //   ...cliente,
  //   CDiasParaVencerFactura: Number(cliente.CDiasParaVencerFactura),
  //   CRecordatorioPostVencido: Number(cliente.CRecordatorioPostVencido),
  //   CFechaIngreso: cliente.CFechaIngreso.toISOString(),
  //   creadoOModificado: cliente.creadoOModificado.toISOString(),
  // }));

  return { clientes, total };
};

/**
 * Obtiene un cliente por su secuencia en la organización
 */
export const getClienteBySecuencia = async (
  orgSecuencia: number,
  organizationId: string,
) => {
  return prisma.cltemae.findUnique({
    where: {
      COrganizationId_COrgSecuencia: {
        COrganizationId: organizationId,
        COrgSecuencia: orgSecuencia,
      },
    },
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
      vendedor: true,
      clienteBankRef: true,
      clienteTradeRefs: {
        orderBy: { CTROrden: "asc" },
      },
    },
  });
};

/**
 * Obtiene el siguiente número de secuencia disponible
 */
export const getSiguienteNumeroCliente = async (
  tx: Prisma.TransactionClient,
  organizationId: string,
) => {
  const ultimoCliente = await tx.cltemae.findFirst({
    where: { COrganizationId: organizationId },
    orderBy: { COrgSecuencia: "desc" },
  });

  return (ultimoCliente?.COrgSecuencia || 0) + 1;
};

// ===== CREACIÓN Y ACTUALIZACIÓN =====

/**
 * Creates a customer inside an existing transaction (e.g. client invite flow).
 */
export const createClienteWithinTransaction = async (
  tx: Prisma.TransactionClient,
  data: CrearClienteDto,
  organizationId: string,
  usuario: string,
) => {
  const ciudad = await tx.ciudad.findUnique({
    where: { id: data.CCiudadId },
  });
  if (!ciudad) {
    throw new Error("City not found");
  }

  if (data.CVendedorVId) {
    const vendedor = await tx.vendedor.findUnique({
      where: { VId: data.CVendedorVId },
    });
    if (!vendedor || vendedor.VOrganizationId !== organizationId) {
      throw new Error("Vendor not found or does not belong to organization");
    }
  }

  const clienteExistente = await tx.cltemae.findUnique({
    where: {
      CNitCedula_COrganizationId: {
        CNitCedula: data.CNitCedula,
        COrganizationId: organizationId,
      },
    },
  });

  if (clienteExistente) {
    throw new Error(
      `Customer with NIT/Cedula ${data.CNitCedula} already exists`,
    );
  }

  const siguienteSecuencia = await getSiguienteNumeroCliente(
    tx,
    organizationId,
  );

  return tx.cltemae.create({
    data: {
      ...data,
      COrganizationId: organizationId,
      COrgSecuencia: siguienteSecuencia,
      CNitCedula: data.CNitCedula,
      CVendedorVId: data.CVendedorVId || null,
      CCorreo2: data.CCorreo2 || null,
      CFechaIngreso: data.CFechaIngreso || new Date(),
      usuario,
    },
    include: {
      ciudad: true,
      vendedor: true,
    },
  });
};

/**
 * Crea un nuevo cliente
 */
export const createCliente = async (
  data: CrearClienteDto,
  organizationId: string,
  usuario: string,
) => {
  return prisma.$transaction((tx) =>
    createClienteWithinTransaction(tx, data, organizationId, usuario),
  );
};

/**
 * Actualiza un cliente existente
 */
export const updateCliente = async (
  id: number,
  data: ActualizarClienteDto,
  organizationId: string,
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Buscar cliente
    const clienteExistente = await tx.cltemae.findUnique({
      where: {
        CId: id,
      },
    });

    if (!clienteExistente) {
      throw new Error("Customer not found");
    }

    // 2. Si se está actualizando ciudad, validar que existe
    if (data.CCiudadId) {
      const ciudad = await tx.ciudad.findUnique({
        where: { id: data.CCiudadId },
      });
      if (!ciudad) {
        throw new Error("City not found");
      }
    }

    // 3. Si se está actualizando vendedor, validar
    if (data.CVendedorVId) {
      const vendedor = await tx.vendedor.findUnique({
        where: { VId: data.CVendedorVId },
      });
      if (!vendedor || vendedor.VOrganizationId !== organizationId) {
        throw new Error("Vendor not found or does not belong to organization");
      }
    }

    // 4. Si se está actualizando NIT/Cedula, validar que no exista
    if (data.CNitCedula && data.CNitCedula !== clienteExistente.CNitCedula) {
      const nitExistente = await tx.cltemae.findUnique({
        where: {
          CNitCedula_COrganizationId: {
            CNitCedula: data.CNitCedula,
            COrganizationId: organizationId,
          },
        },
      });

      if (nitExistente) {
        throw new Error(
          `Customer with NIT/Cedula ${data.CNitCedula} already exists`,
        );
      }
    }

    return tx.cltemae.update({
      where: {
        CId: id,
      },
      data: data,
      include: {
        ciudad: true,
        vendedor: true,
      },
    });
  });
};

/**
 * Elimina un cliente
 */
export const deleteCliente = async (id: number, organizationId: string) => {
  try {
    // Verificar que el cliente existe y pertenece a la organización
    const cliente = await prisma.cltemae.findUnique({
      where: {
        CId: id,
      },
    });

    if (!cliente) {
      throw new Error("Customer not found");
    }

    // Intentar eliminar
    await prisma.cltemae.delete({
      where: {
        CId: id,
      },
    });
  } catch (error) {
    const errorInfo = handlePrismaError(error);
    throw new Error(errorInfo.message);
  }
};
