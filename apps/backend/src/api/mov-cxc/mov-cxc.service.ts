import { prisma } from "../../core/db.js";
import type { MovCXCType, Prisma } from "../../generated/prisma/client.js";
import type { ListMovCXCQuery } from "./mov-cxc.validator.js";
import { EntityNotFoundError } from "../../errors/EntityErrors.js";

interface ListMovCXCOptions extends ListMovCXCQuery {
  organizationId: string;
  limit: number;
  movementTypes: MovCXCType[];
}

/**
 * Lista movimientos CXC (credit notes o debit notes) con paginación y filtros
 */
export const listMovCXC = async (options: ListMovCXCOptions) => {
  const {
    page,
    limit,
    search,
    fechaDesde,
    fechaHasta,
    organizationId,
    movementTypes,
  } = options;

  const skip = (page - 1) * limit;

  const where: Prisma.MovCXCWhereInput = {
    MCOrganizationId: organizationId,
    MCMovementType: {
      in: movementTypes,
    },
  };

  // Filtro de búsqueda
  if (search) {
    const searchNumber = parseInt(search);
    const isNumber = !isNaN(searchNumber);
    where.OR = [
      { MCNroDocumento: { contains: search, mode: "insensitive" } },
      { MCDescripcion: { contains: search, mode: "insensitive" } },
      ...(isNumber ? [{ MCNro: searchNumber }] : []),
      {
        facturag: {
          OR: [
            { FGNro: searchNumber },
            {
              cltemae: {
                OR: [
                  { CRazonSocial: { contains: search, mode: "insensitive" } },
                  { CNitCedula: { contains: search, mode: "insensitive" } },
                ],
              },
            },
          ],
        },
      },
    ];
  }

  // Filtro de fechas
  if (fechaDesde || fechaHasta) {
    where.MCFecha = {};
    if (fechaDesde) {
      where.MCFecha.gte = fechaDesde;
    }
    if (fechaHasta) {
      where.MCFecha.lte = fechaHasta;
    }
  }

  const [movimientos, total] = await prisma.$transaction([
    prisma.movCXC.findMany({
      where,
      skip,
      take: limit,
      orderBy: { creadoOModificado: "desc" },
      include: {
        facturag: {
          include: {
            cltemae: {
              select: {
                CId: true,
                COrgSecuencia: true,
                CRazonSocial: true,
                CNitCedula: true,
              },
            },
            vendedor: {
              select: {
                VId: true,
                VNombre: true,
              },
            },
          },
        },
        walletPayment: { include: { bank: true } },
        creditCardPayment: { include: { bank: true } },
        transferPayment: { include: { bank: true } },
        checkPayment: { include: { bank: true } },
      },
    }),
    prisma.movCXC.count({ where }),
  ]);

  return { movimientos, total };
};

/**
 * Obtiene un movimiento CXC por su secuencia en la factura
 */
export const getMovCXCBySecuencia = async (
  secuencia: number,
  organizationId: string,
  movementTypes: MovCXCType[],
) => {
  // Buscar el movimiento por secuencia
  // La secuencia es única por factura, así que necesitamos buscar en todas las facturas
  // y luego filtrar por secuencia
  const movimientos = await prisma.movCXC.findMany({
    where: {
      MCOrganizationId: organizationId,
      MCMovementType: {
        in: movementTypes,
      },
      MCSecuencia: secuencia,
    },
    include: {
      facturag: {
        include: {
          cltemae: {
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
          },
          vendedor: true,
        },
      },
      walletPayment: { include: { bank: true } },
      creditCardPayment: { include: { bank: true } },
      transferPayment: { include: { bank: true } },
      checkPayment: { include: { bank: true } },
      facturaReturnItems: {
        include: {
          invcaruni: {
            include: {
              grupo: true,
              unidadDeMedida: true,
            },
          },
        },
      },
    },
    orderBy: {
      creadoOModificado: "desc",
    },
  });

  if (movimientos.length === 0) {
    throw new EntityNotFoundError("Credit/Debit note not found");
  }

  // Si hay múltiples, devolver el más reciente
  return movimientos[0];
};
