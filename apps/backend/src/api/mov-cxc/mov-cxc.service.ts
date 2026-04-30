import { prisma } from "../../core/db.js";
import type {
  Prisma,
  TipoPropositoMovkar,
} from "../../generated/prisma/client.js";
import type { ListMovCXCQuery } from "./mov-cxc.validator.js";
import { EntityNotFoundError } from "../../errors/EntityErrors.js";

interface ListMovCXCOptions extends ListMovCXCQuery {
  organizationId: string;
  limit: number;
  tipoProposito: TipoPropositoMovkar[];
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
    tipoProposito,
  } = options;

  const skip = (page - 1) * limit;

  // Primero, obtener los tipos de movimiento que corresponden al propósito
  const tiposMovimiento = await prisma.tmovkar.findMany({
    where: {
      TOrganizationId: organizationId,
      TProposito: {
        in: tipoProposito,
      },
    },
    select: {
      TId: true,
    },
  });

  const tipoMovimientoIds = tiposMovimiento.map((t) => t.TId);

  if (tipoMovimientoIds.length === 0) {
    return { movimientos: [], total: 0 };
  }

  const where: Prisma.MovCXCWhereInput = {
    MCOrganizationId: organizationId,
    MCTipoMovimientoId: {
      in: tipoMovimientoIds,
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
        tipoMovimiento: {
          select: {
            TId: true,
            TProposito: true,
            TDescripcion: true,
          },
        },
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
  tipoProposito: TipoPropositoMovkar[],
) => {
  // Primero, obtener los tipos de movimiento que corresponden al propósito
  const tiposMovimiento = await prisma.tmovkar.findMany({
    where: {
      TOrganizationId: organizationId,
      TProposito: {
        in: tipoProposito,
      },
    },
    select: {
      TId: true,
    },
  });

  const tipoMovimientoIds = tiposMovimiento.map((t) => t.TId);

  if (tipoMovimientoIds.length === 0) {
    throw new EntityNotFoundError("Movement type not found");
  }

  // Buscar el movimiento por secuencia
  // La secuencia es única por factura, así que necesitamos buscar en todas las facturas
  // y luego filtrar por secuencia
  const movimientos = await prisma.movCXC.findMany({
    where: {
      MCOrganizationId: organizationId,
      MCTipoMovimientoId: {
        in: tipoMovimientoIds,
      },
      MCSecuencia: secuencia,
    },
    include: {
      tipoMovimiento: {
        select: {
          TId: true,
          TProposito: true,
          TDescripcion: true,
        },
      },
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
