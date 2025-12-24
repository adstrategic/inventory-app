import { prisma } from "../../core/db";
import { Prisma } from "../../generated/prisma/client";
import { handlePrismaError } from "../../utils/prismaErrorHandler";
import {
  CrearClienteDto,
  ActualizarClienteDto,
  ListClientesQuery,
} from "./clientes.validator";

interface ListClientesOptions extends ListClientesQuery {
  organizacionId: string;
  limit: number;
}

// ===== SERVICIOS DE LISTADO Y CONSULTA =====

/**
 * Lista todos los clientes con paginación y búsqueda
 */
export const listClientes = async (options: ListClientesOptions) => {
  const { page, limit, search, organizacionId } = options;

  const skip = (page - 1) * limit;

  const where: Prisma.CltemaeWhereInput = { COrganizacionId: organizacionId };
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
      orderBy: { COrgSecuencia: "asc" },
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
  organizacionId: string
) => {
  return prisma.cltemae.findUnique({
    where: {
      COrganizacionId_COrgSecuencia: {
        COrganizacionId: organizacionId,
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
    },
  });
};

/**
 * Obtiene el siguiente número de secuencia disponible
 */
export const getSiguienteNumeroCliente = async (
  tx: Prisma.TransactionClient,
  organizacionId: string
) => {
  const ultimoCliente = await tx.cltemae.findFirst({
    where: { COrganizacionId: organizacionId },
    orderBy: { COrgSecuencia: "desc" },
  });

  return (ultimoCliente?.COrgSecuencia || 0) + 1;
};

// ===== CREACIÓN Y ACTUALIZACIÓN =====

/**
 * Crea un nuevo cliente
 */
export const createCliente = async (
  data: CrearClienteDto,
  organizacionId: string,
  usuario: string
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Validar que la ciudad existe
    const ciudad = await tx.ciudad.findUnique({
      where: { id: data.CCiudadId },
    });
    if (!ciudad) {
      throw new Error("City not found");
    }

    // 2. Validar vendedor si se proporciona
    if (data.CVendedorVId) {
      const vendedor = await tx.vendedor.findUnique({
        where: { VId: data.CVendedorVId },
      });
      if (!vendedor || vendedor.VOrganizacionId !== organizacionId) {
        throw new Error("Vendor not found or does not belong to organization");
      }
    }

    // 3. Validar que el NIT/Cedula no exista ya
    const clienteExistente = await tx.cltemae.findUnique({
      where: {
        CNitCedula_COrganizacionId: {
          CNitCedula: data.CNitCedula,
          COrganizacionId: organizacionId,
        },
      },
    });

    if (clienteExistente) {
      throw new Error(
        `Customer with NIT/Cedula ${data.CNitCedula} already exists`
      );
    }

    // 4. Calcular siguiente secuencia
    const siguienteSecuencia = await getSiguienteNumeroCliente(
      tx,
      organizacionId
    );

    // 5. Crear cliente
    return tx.cltemae.create({
      data: {
        ...data,
        COrganizacionId: organizacionId,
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
  });
};

/**
 * Actualiza un cliente existente
 */
export const updateCliente = async (
  id: number,
  data: ActualizarClienteDto,
  organizacionId: string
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
      if (!vendedor || vendedor.VOrganizacionId !== organizacionId) {
        throw new Error("Vendor not found or does not belong to organization");
      }
    }

    // 4. Si se está actualizando NIT/Cedula, validar que no exista
    if (data.CNitCedula && data.CNitCedula !== clienteExistente.CNitCedula) {
      const nitExistente = await tx.cltemae.findUnique({
        where: {
          CNitCedula_COrganizacionId: {
            CNitCedula: data.CNitCedula,
            COrganizacionId: organizacionId,
          },
        },
      });

      if (nitExistente) {
        throw new Error(
          `Customer with NIT/Cedula ${data.CNitCedula} already exists`
        );
      }
    }

    console.log(data.CFechaIngreso);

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
export const deleteCliente = async (id: number, organizacionId: string) => {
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
