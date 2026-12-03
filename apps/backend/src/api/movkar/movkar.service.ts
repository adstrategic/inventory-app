import { Prisma } from "../../generated/prisma/client.js";
import { TipoPropositoMovkar } from "../../generated/prisma/enums.js";
import { prisma } from "../../core/db.js";
import type {
  BuscarMovimientosOptions,
  CrearMovimientoDto,
  ValidarExistenciasDto,
} from "./movkar.validator.js";
import { getReservedQuantityByLote } from "../reservations/reservations.service.js";
import { esPeriodoAbierto } from "../periodo/periodo.service.js";
import {
  assertPeriodoAbierto,
  formatPeriodo,
  type Periodo,
} from "./kardex-periodo.js";

// ===============================================
// SERVICIOS DE CONSULTA
// ===============================================

// Función para obtener costo promedio (para uso del frontend)
export const obtenerCostoPromedioProducto = async (
  tx: Prisma.TransactionClient,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  mes: number,
  ano: number,
) => {
  const kardex = await tx.kardex.findFirst({
    where: {
      KOrganizationId: organizationId,
      KInvcaruniId: invcaruniId,
      KAlmacenId: almacenId,
      KMes: mes,
      KAno: ano,
    },
    select: {
      KCostoPromedio: true,
    },
  });

  return {
    costoPromedio: Number(kardex?.KCostoPromedio || 0),
  };
};

export const listarMovimientos = async (
  options: BuscarMovimientosOptions & {
    organizationId: string;
    mes: number;
    ano: number;
  },
) => {
  const {
    page,
    limit,
    search,
    organizationId,
    mes,
    ano,
    tipoMovimiento,
    fechaInicio,
    fechaFin,
    kardexLoteId,
    invcaruniId,
    proveedorId,
    clienteId,
    nroDocumento,
    group,
    country,
  } = options;

  const skip = (page - 1) * limit;

  const where: Prisma.MovkarWhereInput = {
    MVOrganizationId: organizationId,
  };

  // Filtros opcionales
  if (tipoMovimiento) {
    where.MVTipoMovimientoId = Number(tipoMovimiento);
  }

  if (fechaInicio && fechaFin) {
    // Explicit date range takes priority
    where.MVFecha = {
      gte: fechaInicio,
      lte: fechaFin,
    };
  } else {
    // Default: scope to the active period month
    const year = 2000 + ano;
    where.MVFecha = {
      gte: new Date(year, mes - 1, 1, 0, 0, 0, 0),
      lte: new Date(year, mes, 0, 23, 59, 59, 999),
    };
  }

  if (proveedorId) {
    where.MVProveedorId = proveedorId;
  }

  if (clienteId) {
    where.MVClienteId = clienteId;
  }

  if (nroDocumento) {
    where.MVNroDocumento = nroDocumento;
  }

  if (kardexLoteId) {
    where.kardexDet = { KDKardexLoteId: kardexLoteId };
  }

  if (invcaruniId) {
    where.MVInvcaruniId = invcaruniId;
  }

  if ((group && group !== "All") || (country && country !== "All")) {
    where.invcaruni = {
      ...(group && group !== "All"
        ? { grupo: { GDescripcion: group } }
        : {}),
      ...(country && country !== "All"
        ? { origenPais: { nombre: country } }
        : {}),
    };
  }

  if (search && search.trim()) {
    where.OR = [
      {
        invcaruni: {
          CKDescripcion: { contains: search, mode: "insensitive" },
        },
      },
      {
        mproved: {
          MPDescripcion: { contains: search, mode: "insensitive" },
        },
      },
      {
        cltemae: {
          CNombreCliente: { contains: search, mode: "insensitive" },
        },
      },
      { MVLote: { contains: search, mode: "insensitive" } },
      { MVLoteNroDocumento: { contains: search, mode: "insensitive" } },
    ];
  }

  const [items, total] = await prisma.$transaction([
    prisma.movkar.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ MVFecha: "asc" }, { MVId: "asc" }],
      include: {
        tmovkar: {
          select: {
            TDescripcion: true,
            TAbreviatura: true,
            TTipo: true,
            TClase: true,
            TAfecta: true,
          },
        },
        invcaruni: {
          select: {
            CKDescripcion: true,
            CKOrigenId: true,
            origenPais: {
              select: {
                id: true,
                nombre: true,
              },
            },
            CKCodigo: true,
          },
        },
        almacen: {
          select: {
            ALNombre: true,
          },
        },
        mproved: {
          select: {
            MPDescripcion: true,
            MPNro: true,
          },
        },
        cltemae: {
          select: {
            CNombreCliente: true,
            CNitCedula: true,
          },
        },
      },
    }),
    prisma.movkar.count({ where }),
  ]);
  const movimientos = items.map((item) => {
    const partnerName =
      item.mproved?.MPDescripcion || item.cltemae?.CNombreCliente || "-";
    const lotDocument =
      item.MVLoteNroDocumento || item.MVNroDocumento || String(item.MVLote);
    const dashboardTransac = item.tmovkar.TDescripcion;

    return {
      ...item,
      dashboardTransac,
      dashboardType: item.tmovkar.TTipo,
      dashboardClass: item.tmovkar.TClase,
      dashboardPartner: partnerName,
      dashboardNrDoc: `${item.MVLote}-${lotDocument}`,
      dashboardPurchaseOrInvoiceRef: item.MVNroDocumento,
      dashboardLastCost: Number(item.MVCostoSalida || item.MVCostoUltimo || 0),
      dashboardSalePrice: 0,
    };
  });

  return { movimientos, total };
};

export const obtenerMovimientoPorId = async (
  id: number,
  organizationId: string,
) => {
  return prisma.movkar.findFirst({
    where: {
      MVId: id,
      MVOrganizationId: organizationId,
    },
    include: {
      tmovkar: true,
      invcaruni: true,
      almacen: true,
      organization: true,
      mproved: true,
      cltemae: true,
      ciudad: true,
    },
  });
};

export const obtenerMovimientoPorSecuencial = async (
  secuencial: number,
  organizationId: string,
) => {
  const movimiento = await prisma.movkar.findFirst({
    where: {
      MVOrgSecuencia: secuencial,
      MVOrganizationId: organizationId,
    },
    include: {
      tmovkar: {
        select: {
          TId: true,
          TDescripcion: true,
          TTipo: true,
          TAfecta: true,
          TProv: true,
          TPedido: true,
          TFactura: true,
        },
      },
      invcaruni: {
        select: {
          CKId: true,
          CKDescripcion: true,
          CKOrigenId: true,
          origenPais: {
            select: {
              id: true,
              nombre: true,
            },
          },
          CKPrecioPublico: true,
        },
      },
      almacen: {
        select: {
          ALId: true,
          ALNombre: true,
          ALTelefono: true,
        },
      },
      organization: {
        select: {
          id: true,
          name: true,
        },
      },
      mproved: {
        select: {
          MPId: true,
          MPDescripcion: true,
          MPNro: true,
        },
      },
      cltemae: {
        select: {
          CId: true,
          CNombreCliente: true,
          CNitCedula: true,
        },
      },
      kardexDet: {
        select: {
          KDId: true,
          KDFecha: true,
          KDExistenciaFin: true,
        },
      },
    },
  });

  return movimiento;
};

// ===============================================
// VALIDACIONES DE NEGOCIO (Basadas en COBOL)
// ===============================================

export const validarTipoMovimiento = async (
  tipoMovimientoId: number,
  organizationId: string,
  tx?: Prisma.TransactionClient,
) => {
  const client = tx || prisma;
  const tipoMovimiento = await client.tmovkar.findFirst({
    where: {
      TId: tipoMovimientoId,
      TOrganizationId: organizationId,
    },
  });

  if (!tipoMovimiento) {
    throw new Error("Transaction not registered");
  }

  return tipoMovimiento;
};

export const validarExistencias = async (
  data: ValidarExistenciasDto & {
    organizationId: string;
    invcaruniId: number;
    almacenId: number;
  },
) => {
  const { tipoMovimiento, organizationId, invcaruniId, almacenId } = data;

  // Solo validar para salidas (tipo 2)
  if (tipoMovimiento !== 2) {
    return { valido: true, existenciaActual: 0 };
  }

  // NUEVA LÓGICA: Buscar en Kardex padre para obtener existencias totales
  const kardex = await prisma.kardex.findFirst({
    where: {
      KOrganizationId: organizationId,
      KInvcaruniId: invcaruniId,
      KAlmacenId: almacenId,
    },
  });

  if (!kardex) {
    throw new Error("Kardex record not found - please verify");
  }

  const existenciaTotal = Number(kardex.KExistenciaFin);

  // Validaciones como en COBOL líneas 545-565 pero usando inventario total
  if (existenciaTotal <= 0) {
    throw new Error("Cannot make outputs with zero stock");
  }

  if (data.cantidad > existenciaTotal) {
    throw new Error("Insufficient stock in total inventory");
  }

  return { valido: true, existenciaActual: existenciaTotal };
};

export const obtenerUltimoLoteDisponible = async (
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  nroDocumento?: string,
): Promise<string> => {
  const whereClause: any = {
    MVOrganizationId: organizationId,
    MVAlmacenId: almacenId,
    tmovkar: {
      TTipo: 1, // Solo entradas
    },
  };

  // If nroDocumento is provided, filter by it
  if (nroDocumento) {
    whereClause.MVNroDocumento = nroDocumento;
  }

  const ultimoMovimiento = await prisma.movkar.findFirst({
    where: whereClause,
    orderBy: {
      MVLote: "desc",
    },
    select: {
      MVLote: true,
    },
  });

  return ultimoMovimiento?.MVLote ?? "";
};

/**
 * Validates that the given period (mes, ano) is open (not closed).
 * Returns true if the period is open and movements can be created.
 * Throws an error if the period is closed.
 */
export const validarMesCerrado = async (
  mes: number,
  ano: number,
  organizationId: string,
): Promise<boolean> => {
  const abierto = await esPeriodoAbierto(organizationId, mes, ano);
  if (!abierto) {
    throw new Error(
      `Period ${mes}/${2000 + ano} is closed. Movements cannot be registered in closed periods.`,
    );
  }
  return true;
};

export const validarProveedorCliente = async (
  tipoMovimiento: any,
  proveedorId: number | null,
  clienteId: number | null,
  organizationId: string,
  tx?: Prisma.TransactionClient,
) => {
  const client = tx || prisma;
  const shouldRequireProveedor =
    tipoMovimiento.TTipo === 1 && tipoMovimiento.TProv === true;
  const shouldRequireCliente =
    tipoMovimiento.TTipo === 2 && tipoMovimiento.TCliente === true;

  if (shouldRequireProveedor && !proveedorId) {
    throw new Error("Supplier required for this type of movement");
  }

  if (shouldRequireCliente && !clienteId) {
    throw new Error("Client required for this type of movement");
  }

  // If IDs are present, validate they exist in the organization (even when not required).
  if (proveedorId) {
    const proveedor = await client.mproved.findFirst({
      where: {
        MPId: proveedorId,
        MPOrganizationId: organizationId,
      },
    });

    if (!proveedor) {
      throw new Error("Supplier not registered");
    }
  }

  if (clienteId) {
    const cliente = await client.cltemae.findFirst({
      where: {
        CId: clienteId,
        COrganizationId: organizationId,
      },
    });

    if (!cliente) {
      throw new Error("Client not registered");
    }
  }
};

// ===============================================
// OPERACIONES PRINCIPALES
// ===============================================

/**
 * Crea un movimiento de inventario dentro de una transacción existente
 * Versión que acepta un cliente de transacción
 */
export const crearMovimientoConTx = async (
  tx: Prisma.TransactionClient,
  data: CrearMovimientoDto & {
    MVLoteNroDocumento?: string;
    organizationId: string;
    mes: number;
    ano: number;
    /**
     * Exits only: stock reserved by this dispatch order counts as available (the
     * dispatch of that order is what consumes it). Every other reservation is
     * protected. Not settable from the API: only the dispatch flow passes it.
     */
    excludeReservationsOfDispatchOrderGId?: number;
  },
  usuario: string,
  devolucionDeCliente: boolean,
) => {
  const { organizationId, invcaruniId, almacenId, ciudadId, mes, ano } = data;

  // 1. Validar tipo de movimiento (líneas 348-356 del COBOL)
  const tipoMovimiento = await validarTipoMovimiento(
    data.MVTipoMovimientoId,
    organizationId,
    tx,
  );

  const calcularCostoPromedio = tipoMovimiento.TRecalcular;

  // 1b. Pérdida por calidad: es una salida que descarga un lote específico. Exigir
  // modo manual con un lote (el costo de salida ya es el promedio del catálogo).
  if (tipoMovimiento.TProposito === TipoPropositoMovkar.PERDIDA_CALIDAD) {
    const hasLotesManual = data.lotesManual && data.lotesManual.length > 0;
    const hasSingleLot =
      Boolean(data.MVLote?.trim()) &&
      typeof data.MVLoteNroDocumento === "string" &&
      data.MVLoteNroDocumento.trim().length > 0;
    if (data.modoSalida !== "manual" || (!hasLotesManual && !hasSingleLot)) {
      throw new Error(
        "Quality-loss movements must specify the lot they discharge.",
      );
    }
  }

  // 2. Validar mes cerrado (líneas 314-318 del COBOL)
  await validarMesCerrado(mes, ano, organizationId);

  // 3. Obtener o crear kardex padre (producto-almacén)
  const kardex = await obtenerOCrearKardex(
    tx,
    organizationId,
    invcaruniId,
    almacenId,
    usuario,
    mes,
    ano,
  );

  // 4. Validar proveedor/cliente según tipo (omitir para ajustes de inventario)
  if (!devolucionDeCliente && !tipoMovimiento.TAjusteInventario) {
    await validarProveedorCliente(
      tipoMovimiento,
      data.MVProveedorId || null,
      data.MVClienteId || null,
      organizationId,
      tx,
    );
  }

  // 4b. Para entradas normales (no ajuste), el costo debe ser > 0 o marcar como costo temporal cero
  if (
    tipoMovimiento.TTipo === 1 &&
    !tipoMovimiento.TAjusteInventario &&
    !data.MVEsCostoTemporalCero &&
    (data.MVCostoPrecio ?? 0) === 0
  ) {
    throw new Error(
      "Cost/price must be greater than 0 or check the temporary zero cost option.",
    );
  }

  // 5. NUEVA LÓGICA: Separar flujo por tipo de movimiento
  if (tipoMovimiento.TTipo === 1) {
    // ============ ENTRADA ============
    // For inventory adjustments with no cost provided, use the current kardex avg cost
    // so value fields are calculated correctly without recalculating the avg cost.
    let dataEntrada = data;
    if (tipoMovimiento.TAjusteInventario && (data.MVCostoPrecio ?? 0) === 0) {
      const costoPromedio = Number(kardex.KCostoPromedio || 0);
      dataEntrada = { ...data, MVCostoPrecio: costoPromedio };
    }

    // First-time adjustment registration: user supplied a cost and the kardex has no avg cost yet.
    // Treat as importation so avg cost and last cost are set on kardex, kardexLote, and kardexDet.
    const esPrimerRegistroAjuste =
      tipoMovimiento.TAjusteInventario &&
      (dataEntrada.MVCostoPrecio ?? 0) > 0 &&
      Number(kardex.KCostoPromedio || 0) === 0;

    return await procesarEntrada(
      tx,
      kardex,
      dataEntrada,
      tipoMovimiento,
      organizationId,
      invcaruniId,
      almacenId,
      ciudadId,
      usuario,
      esPrimerRegistroAjuste ? true : calcularCostoPromedio,
      devolucionDeCliente,
      mes,
      ano,
    );
  } else {
    // ============ SALIDA ============
    const { costoPromedio, costoUltimo } = await obtenerCostosKardex(
      tx,
      organizationId,
      invcaruniId,
      almacenId,
      mes,
      ano,
    );

    const dataConCosto = {
      ...data,
      MVCostoSalida: costoPromedio,
    };

    return await procesarSalida(
      tx,
      kardex,
      dataConCosto,
      tipoMovimiento,
      organizationId,
      invcaruniId,
      almacenId,
      ciudadId,
      usuario,
      calcularCostoPromedio,
      costoPromedio,
      costoUltimo,
      mes,
      ano,
    );
  }
};

export const crearMovimiento = async (
  data: CrearMovimientoDto & {
    organizationId: string;
    mes: number;
    ano: number;
  },
  usuario: string,
  devolucionDeCliente: boolean,
) => {
  return prisma.$transaction(async (tx) => {
    return await crearMovimientoConTx(tx, data, usuario, devolucionDeCliente);
  });
};

/**
 * Creates multiple movements (input or output) in a single transaction.
 * Each line is one movement; on any failure the whole transaction rolls back.
 */
export const crearMovimientosBulk = async (
  payload: { lineas: CrearMovimientoDto[] },
  organizationId: string,
  usuario: string,
  devolucionDeCliente: boolean = false,
  mes: number,
  ano: number,
) => {
  const created = await prisma.$transaction(async (tx) => {
    const results: Awaited<ReturnType<typeof crearMovimientoConTx>>[] = [];
    for (const linea of payload.lineas) {
      const movimiento = await crearMovimientoConTx(
        tx,
        { ...linea, organizationId, mes, ano },
        usuario,
        devolucionDeCliente,
      );
      results.push(movimiento);
    }
    return results;
  });
  return { data: created, count: created.length };
};

// ===============================================
// FUNCIONES AUXILIARES
// ===============================================

// Función para obtener el costo promedio del kardex padre
async function obtenerCostoPromedioKardex(
  tx: Prisma.TransactionClient,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
): Promise<number> {
  const kardex = await tx.kardex.findFirst({
    where: {
      KOrganizationId: organizationId,
      KInvcaruniId: invcaruniId,
      KAlmacenId: almacenId,
    },
    select: {
      KCostoPromedio: true,
    },
  });

  return Number(kardex?.KCostoPromedio || 0);
}

// Función para obtener costo promedio y costo último del kardex padre
async function obtenerCostosKardex(
  tx: Prisma.TransactionClient,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  mes: number,
  ano: number,
): Promise<{ costoPromedio: number; costoUltimo: number }> {
  const kardex = await tx.kardex.findFirst({
    where: {
      KOrganizationId: organizationId,
      KInvcaruniId: invcaruniId,
      KAlmacenId: almacenId,
      KMes: mes,
      KAno: ano,
    },
    select: {
      KCostoPromedio: true,
      KCostoUltimo: true,
    },
  });

  return {
    costoPromedio: Number(kardex?.KCostoPromedio || 0),
    costoUltimo: Number(kardex?.KCostoUltimo || 0),
  };
}

async function obtenerOCrearKardex(
  tx: Prisma.TransactionClient,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  usuario: string,
  mes: number,
  ano: number,
) {
  // Buscar kardex padre existente
  let kardex = await tx.kardex.findFirst({
    where: {
      KOrganizationId: organizationId,
      KInvcaruniId: invcaruniId,
      KAlmacenId: almacenId,
      KMes: mes,
      KAno: ano,
    },
  });

  if (!kardex) {
    // Crear kardex padre si no existe (líneas 887-894 del COBOL)
    const siguienteSecuencia = await obtenerSiguienteSecuenciaKardex(
      tx,
      organizationId,
    );

    kardex = await tx.kardex.create({
      data: {
        KOrganizationId: organizationId,
        KInvcaruniId: invcaruniId,
        KAlmacenId: almacenId,
        KNroTarjeta: "000001", // Valor por defecto
        KUltimoDetalle: "INICIAL",
        KOrgSecuencia: siguienteSecuencia,
        KMes: mes,
        KAno: ano,
        usuario,
        // TODO: revisar si se debe setear el valor por defecto
        KFechaUltimoConteo: new Date(),
      },
    });
  }

  return kardex;
}

async function obtenerOCrearKardexLote(
  tx: Prisma.TransactionClient,
  kardexId: number,
  lote: string,
  nroDocumento: string,
  ciudadId: number,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  usuario: string,
  fecha: Date,
  mes: number,
  ano: number,
) {
  // Buscar kardex lote existente
  let kardexLote = await tx.kardexLote.findFirst({
    where: {
      KLKardexId: kardexId,
      KLLote: lote,
      KLNroDocumento: nroDocumento,
      KLCiudadId: ciudadId,
      KLOrganizationId: organizationId,
      KLMes: mes,
      KLAno: ano,
    },
  });

  if (!kardexLote) {
    // Crear kardex lote si no existe (líneas 923-934 del COBOL)
    kardexLote = await tx.kardexLote.create({
      data: {
        KLOrganizationId: organizationId,
        KLKardexId: kardexId,
        KLCiudadId: ciudadId,
        KLInvcaruniId: invcaruniId,
        KAlmacenId: almacenId,
        KLLote: lote,
        KLNroDocumento: nroDocumento, // Differentiate by document number
        KLMes: mes,
        KLAno: ano,
        KLFechaUltimaEntrada: fecha,
        usuario,
      },
    });
  }

  return kardexLote;
}

async function obtenerOCrearKardexDet(
  tx: Prisma.TransactionClient,
  kardexLoteId: number,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  lote: string,
  fecha: Date,
  usuario: string,
  mes: number,
  ano: number,
) {
  // Buscar kardex detallado existente para la fecha (optimizado con nuevo constraint)
  // TODO: use unique constraint instead of findFirst
  let kardexDet = await tx.kardexDet.findFirst({
    where: {
      KDKardexLoteId: kardexLoteId,
      KDFecha: fecha,
      KDMes: mes,
      KDAno: ano,
    },
  });

  if (!kardexDet) {
    // Crear nuevo registro siguiendo lógica del COBOL con campos desnormalizados
    kardexDet = await tx.kardexDet.create({
      data: {
        KDKardexLoteId: kardexLoteId,
        KDOrganizationId: organizationId,
        KDInvcaruniId: invcaruniId,
        KDAlmacenId: almacenId,
        KDCiudadId: ciudadId,
        KDLote: lote,
        KDFecha: fecha,
        KDExistenciaInicial: 0,
        KDCostoPromedio: 0,
        KDMes: mes,
        KDAno: ano,
        usuario,
      },
    });
  }

  return kardexDet;
}

async function obtenerSiguienteSecuenciaKardex(
  tx: Prisma.TransactionClient,
  organizationId: string,
): Promise<number> {
  const ultimoKardex = await tx.kardex.findFirst({
    where: { KOrganizationId: organizationId },
    orderBy: { KOrgSecuencia: "desc" },
  });

  return (ultimoKardex?.KOrgSecuencia || 0) + 1;
}

async function obtenerSiguienteOrgSecuencia(
  tx: Prisma.TransactionClient,
  organizationId: string,
): Promise<number> {
  const ultimoMovimiento = await tx.movkar.findFirst({
    where: { MVOrganizationId: organizationId },
    orderBy: { MVOrgSecuencia: "desc" },
  });

  return (ultimoMovimiento?.MVOrgSecuencia || 0) + 1;
}

async function obtenerSiguienteSecuencial(
  tx: Prisma.TransactionClient,
  organizationId: string,
): Promise<number> {
  const ultimoMovimiento = await tx.movkar.findFirst({
    where: { MVOrganizationId: organizationId },
    orderBy: { MVSecuencial: "desc" },
  });

  return (ultimoMovimiento?.MVSecuencial || 0) + 1;
}

async function actualizarKardexLote({
  tx,
  kardexLoteId,
  tipoMovimiento,
  cantidad,
  costoUltimo,
  costoPromedioCalculado,
  fechaMovimiento,
  preservarCostos = false,
}: {
  tx: Prisma.TransactionClient;
  kardexLoteId: number;
  tipoMovimiento: number;
  cantidad: number;
  costoUltimo: number;
  costoPromedioCalculado: number;
  fechaMovimiento?: Date;
  preservarCostos?: boolean;
}) {
  const kardexLote = await tx.kardexLote.findUnique({
    where: { KLId: kardexLoteId },
  });

  if (!kardexLote) {
    throw new Error("Kardex lot not found");
  }

  const existenciaActual = Number(kardexLote.KLExistenciaFin);
  const entradasActuales = Number(kardexLote.KLEntradas);
  const salidasActuales = Number(kardexLote.KLSalidas);
  const valorEntradasActual = Number(kardexLote.KLValorEntradas);
  const valorSalidasActual = Number(kardexLote.KLValorSalidas);

  if (tipoMovimiento === 1) {
    // Entrada: costoUltimo = purchase price, costoPromedioCalculado = pre-calculated average
    const nuevaExistencia = existenciaActual + cantidad;
    const nuevoValorEntradas = valorEntradasActual + cantidad * costoUltimo;

    const nuevoValorCostoPromedio = nuevaExistencia * costoPromedioCalculado;
    const nuevoValorCostoUltimo = nuevaExistencia * costoUltimo;

    return await tx.kardexLote.update({
      where: { KLId: kardexLoteId },
      data: {
        KLExistenciaFin: nuevaExistencia,
        KLEntradas: entradasActuales + cantidad,
        KLValorEntradas: nuevoValorEntradas,
        ...(!preservarCostos && {
          KLCostoUltimo: costoUltimo,
          KLCostoPromedio: costoPromedioCalculado,
          KLValorCostoUltimo: nuevoValorCostoUltimo,
          KLValorCostoPromedio: nuevoValorCostoPromedio,
        }),
        ...(fechaMovimiento && { KLFechaUltimaEntrada: fechaMovimiento }),
      },
    });
  } else {
    // Salida: costoUltimo and costoPromedioCalculado from Kardex total
    const nuevaExistencia = existenciaActual - cantidad;
    const nuevoValorSalidas =
      valorSalidasActual + cantidad * costoPromedioCalculado;

    const nuevoValorCostoPromedio = nuevaExistencia * costoPromedioCalculado;
    const nuevoValorCostoUltimo = nuevaExistencia * costoUltimo;

    await tx.kardexLote.update({
      where: { KLId: kardexLoteId },
      data: {
        KLExistenciaFin: nuevaExistencia,
        KLSalidas: salidasActuales + cantidad,
        KLValorSalidas: nuevoValorSalidas,
        KLCostoUltimo: costoUltimo,
        KLCostoPromedio: costoPromedioCalculado,
        KLValorCostoUltimo: nuevoValorCostoUltimo,
        KLValorCostoPromedio: nuevoValorCostoPromedio,
      },
    });
  }
}

/** Pure formula: (total entries value - total exits value) / costed units, rounded to 2dp. */
const calcularCostoPromedio = (
  valorEntradas: number,
  valorSalidas: number,
  existenciaCosteada: number,
): number =>
  existenciaCosteada > 0
    ? Math.round(((valorEntradas - valorSalidas) / existenciaCosteada) * 100) / 100
    : 0;

/** Lot has a pending temporary-zero-cost entry. Do NOT require KLExistenciaFin > 0 —
 *  a fully sold-out uncosted lot must still count as uncosted so its exits stay deferred. */
const uncostedLoteWhere = {
  kardexDet: {
    some: {
      movkar: {
        some: {
          MVEsCostoTemporalCero: true,
          tmovkar: { TTipo: 1 },
        },
      },
    },
  },
} satisfies Prisma.KardexLoteWhereInput;

async function obtenerExistenciaUncosted(
  tx: Prisma.TransactionClient,
  kardexId: number,
): Promise<number> {
  const result = await tx.kardexLote.aggregate({
    where: {
      KLKardexId: kardexId,
      ...uncostedLoteWhere,
    },
    _sum: { KLExistenciaFin: true },
  });

  return Number(result._sum.KLExistenciaFin || 0);
}

/** Physical stock minus on-hand units in lots with pending zero-cost entries. */
async function obtenerExistenciaCosteada(
  tx: Prisma.TransactionClient,
  kardexId: number,
): Promise<number> {
  const kardex = await tx.kardex.findUnique({
    where: { KId: kardexId },
    select: { KExistenciaFin: true },
  });

  if (!kardex) return 0;

  const existenciaTotal = Number(kardex.KExistenciaFin);
  const existenciaUncosted = await obtenerExistenciaUncosted(tx, kardexId);

  return Math.max(0, existenciaTotal - existenciaUncosted);
}

async function esLoteUncosted(
  tx: Prisma.TransactionClient,
  kardexLoteId: number,
): Promise<boolean> {
  const count = await tx.kardexLote.count({
    where: {
      KLId: kardexLoteId,
      ...uncostedLoteWhere,
    },
  });

  return count > 0;
}

// Fetches current Kardex state and computes the new avg cost after adding a new entry.
// IMPORTANT: Only call when nuevoCostoPorUnidad > 0 — zero-cost entries use 0 directly.
async function calcularNuevoCostoPromedioEntrada(
  tx: Prisma.TransactionClient,
  kardexId: number,
  nuevaCantidad: number,
  nuevoCostoPorUnidad: number,
): Promise<number> {
  const kardex = await tx.kardex.findUnique({
    where: { KId: kardexId },
    select: {
      KValorInicial: true,
      KValorEntradas: true,
      KValorSalidas: true,
      KValorAjustes: true,
    },
  });

  if (!kardex) return nuevoCostoPorUnidad;

  const existenciaCosteadaActual = await obtenerExistenciaCosteada(tx, kardexId);

  // The pool must include the opening value. Omitting it treats stock carried
  // in from the prior period as worthless while still counting its units in the
  // denominator, which collapses the average on the first entry of any period
  // that opens with stock.
  const poolActual =
    Number(kardex.KValorInicial) +
    Number(kardex.KValorEntradas) -
    Number(kardex.KValorSalidas) +
    Number(kardex.KValorAjustes);

  const nuevaExistenciaCosteada = existenciaCosteadaActual + nuevaCantidad;
  const nuevoPool = poolActual + nuevaCantidad * nuevoCostoPorUnidad;

  return calcularCostoPromedio(nuevoPool, 0, nuevaExistenciaCosteada);
}

async function actualizarKardexPadre(
  tx: Prisma.TransactionClient,
  kardexId: number,
  costoUltimo?: number,
  costoPromedioCalculado?: number,
) {
  const [totales, kardexActual] = await Promise.all([
    tx.kardexLote.aggregate({
      where: { KLKardexId: kardexId },
      _sum: {
        KLExistenciaFin: true,
        KLEntradas: true,
        KLSalidas: true,
        KLValorEntradas: true,
        KLValorSalidas: true,
      },
    }),
    // Read current per-unit costs so we can always recompute the aggregated value fields,
    // even when costs are not being updated (e.g. exits, zero-cost entries)
    tx.kardex.findUnique({
      where: { KId: kardexId },
      select: { KCostoPromedio: true, KCostoUltimo: true },
    }),
  ]);

  const existenciaFinal = Number(totales._sum.KLExistenciaFin || 0);
  // Derive the costed existence from the lot totals we just aggregated, NOT
  // from Kardex.KExistenciaFin. That column is the one this function is about
  // to overwrite, so reading it here returns the pre-movement figure and the
  // value columns below would be written one movement behind the quantity
  // beside them. (obtenerExistenciaCosteada stays as-is: its other caller,
  // calcularNuevoCostoPromedioEntrada, runs before the entry is applied and
  // genuinely wants the pre-movement value.)
  const existenciaUncosted = await obtenerExistenciaUncosted(tx, kardexId);
  const existenciaCosteada = Math.max(0, existenciaFinal - existenciaUncosted);
  const costoPromedioEfectivo =
    costoPromedioCalculado ?? Number(kardexActual?.KCostoPromedio || 0);
  const costoUltimoEfectivo =
    costoUltimo ?? Number(kardexActual?.KCostoUltimo || 0);

  await tx.kardex.update({
    where: { KId: kardexId },
    data: {
      KExistenciaFin: existenciaFinal,
      KEntradas: totales._sum.KLEntradas || 0,
      KSalidas: totales._sum.KLSalidas || 0,
      KValorEntradas: totales._sum.KLValorEntradas || 0,
      KValorSalidas: totales._sum.KLValorSalidas || 0,
      // Only update per-unit costs when explicitly provided (entries only)
      ...(costoPromedioCalculado !== undefined && {
        KCostoPromedio: costoPromedioCalculado,
      }),
      ...(costoUltimo !== undefined && { KCostoUltimo: costoUltimo }),
      // Value fields use costed existence so uncosted units carry zero inventory value
      KLValorCostoPromedio: costoPromedioEfectivo * existenciaCosteada,
      KLValorCostoUltimo: costoUltimoEfectivo * existenciaCosteada,
    },
  });
}

async function actualizarKardexDet(
  tx: Prisma.TransactionClient,
  kardexDetId: number,
  tipoMovimiento: number,
  cantidad: number,
  costo: number,
  preservarCostos: boolean = false,
) {
  const kardexDet = await tx.kardexDet.findUnique({
    where: { KDId: kardexDetId },
  });

  if (!kardexDet) {
    throw new Error("Detailed kardex not found");
  }

  const existenciaActual = Number(kardexDet.KDExistenciaFin);
  const entradasActuales = Number(kardexDet.KDEntradas);
  const salidasActuales = Number(kardexDet.KDSalidas);
  const valorEntradasActual = Number(kardexDet.KDValorEntradas);
  const valorSalidasActual = Number(kardexDet.KDValorSalidas);

  if (tipoMovimiento === 1) {
    // Entrada (líneas 897-908 del COBOL)
    const nuevaExistencia = existenciaActual + cantidad;
    const nuevasEntradas = entradasActuales + cantidad;
    const nuevoValorEntradas = valorEntradasActual + cantidad * costo;

    await tx.kardexDet.update({
      where: { KDId: kardexDetId },
      data: {
        KDExistenciaFin: nuevaExistencia,
        KDEntradas: nuevasEntradas,
        KDValorEntradas: nuevoValorEntradas,
        ...(!preservarCostos && {
          KDCostoUltimo: costo,
          KDCostoPromedio: costo,
        }),
      },
    });
  } else {
    // Salida (líneas 910-920 del COBOL)
    const nuevaExistencia = existenciaActual - cantidad;
    const nuevasSalidas = salidasActuales + cantidad;
    const nuevoValorSalidas =
      valorSalidasActual + cantidad * Number(kardexDet.KDCostoPromedio);

    await tx.kardexDet.update({
      where: { KDId: kardexDetId },
      data: {
        KDExistenciaFin: nuevaExistencia,
        KDSalidas: nuevasSalidas,
        KDValorSalidas: nuevoValorSalidas,
      },
    });
  }
}

// ===============================================
// NUEVAS FUNCIONES PARA PROCESAR ENTRADAS Y SALIDAS
// ===============================================

async function procesarEntrada(
  tx: Prisma.TransactionClient,
  kardex: any,
  data: CrearMovimientoDto & { MVLoteNroDocumento?: string },
  tipoMovimiento: any,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  usuario: string,
  calcularCostoPromedio: boolean,
  isReturn: boolean,
  mes: number,
  ano: number,
): Promise<any> {
  // Validar que el lote esté presente para entradas
  if (!data.MVLote?.trim()) {
    throw new Error("Lot identifier is required for entries");
  }

  // 1. Crear o obtener KardexLote específico con el lote del usuario
  const kardexLote = await obtenerOCrearKardexLote(
    tx,
    kardex.KId,
    data.MVLote,
    isReturn ? data.MVLoteNroDocumento! : data.MVNroDocumento,
    ciudadId,
    organizationId,
    invcaruniId,
    almacenId,
    usuario,
    data.MVFecha,
    mes,
    ano,
  );

  // 2. Obtener o crear KardexDet (por fecha)
  let kardexDet = await obtenerOCrearKardexDet(
    tx,
    kardexLote.KLId,
    organizationId,
    invcaruniId,
    almacenId,
    ciudadId,
    data.MVLote,
    data.MVFecha,
    usuario,
    mes,
    ano,
  );

  // 3. Costos de entrada:
  // - entradas normales: MVCostoPrecio (purchase cost)
  // - devoluciones: MVCostoSalida (historical inventory cost)
  const costoCompra = data.MVCostoPrecio ?? 0;
  const costoInventarioEntrada = isReturn
    ? (data.MVCostoSalida ?? 0)
    : costoCompra;
  const esEntradaCostoCero =
    data.MVEsCostoTemporalCero || costoInventarioEntrada === 0;

  let nuevoCostoPromedioCalculado = 0;
  if (calcularCostoPromedio && !esEntradaCostoCero) {
    nuevoCostoPromedioCalculado = await calcularNuevoCostoPromedioEntrada(
      tx,
      kardex.KId,
      data.MVCantidad,
      costoInventarioEntrada,
    );
  }

  // 4. Generar secuencias para el movimiento
  const siguienteOrgSecuencia = await obtenerSiguienteOrgSecuencia(
    tx,
    organizationId,
  );
  const siguienteSecuencial = await obtenerSiguienteSecuencial(
    tx,
    organizationId,
  );

  // 5. Crear el movimiento: MVCostoUltimo = purchase price, MVCostoPrecio = 0, MVCostoSalida = new average
  const nuevoMovimiento = await tx.movkar.create({
    data: {
      MVKardexDetId: kardexDet.KDId,
      MVCiudadId: ciudadId,
      MVTipoMovimientoId: data.MVTipoMovimientoId,
      MVLote: data.MVLote,
      MVLoteNroDocumento: data.MVLoteNroDocumento
        ? data.MVLoteNroDocumento
        : data.MVNroDocumento,
      MVAlmacenId: almacenId,
      MVInvcaruniId: invcaruniId,
      MVProveedorId: data.MVProveedorId,
      MVOrganizationId: organizationId,
      MVFecha: data.MVFecha,
      MVNroDocumento: data.MVNroDocumento,
      MVCantidad: data.MVCantidad,
      // Inventory unit cost that entered the pool (purchase or return historical).
      // Replay reads this; do not store the post-entry average here.
      MVCostoUltimo: costoInventarioEntrada,
      MVCostoPrecio: 0,
      MVCostoSalida: calcularCostoPromedio
        ? nuevoCostoPromedioCalculado
        : (data.MVCostoSalida ?? costoInventarioEntrada),
      MVDescuento: data.MVDescuento || 0,
      MVImpuesto: data.MVImpuesto || 0,
      MVOrgSecuencia: siguienteOrgSecuencia,
      MVSecuencial: siguienteSecuencial,
      MVEsCostoTemporalCero: data.MVEsCostoTemporalCero || false,
      usuario,
      creadoOModificado: new Date(),
    },
  });

  // 6. Actualizar toda la jerarquía de kardex (solo si afecta inventario)
  if (tipoMovimiento.TAfecta) {
    // Adjustments that don't recalculate avg cost still need cost fields written on
    // kardexLote/kardexDet (they start at 0). Use costoInventarioEntrada (= current avg)
    // as both costs so the lote/det records reflect the correct value.
    const esAjusteSinRecalculo =
      tipoMovimiento.TAjusteInventario && !calcularCostoPromedio;
    const costoParaKardexLoteDet = calcularCostoPromedio
      ? costoInventarioEntrada
      : (data.MVCostoSalida ?? costoInventarioEntrada);
    const costoPromedioParaLote = calcularCostoPromedio
      ? nuevoCostoPromedioCalculado
      : esAjusteSinRecalculo
        ? costoInventarioEntrada
        : 0;

    await actualizarKardexDet(
      tx,
      kardexDet.KDId,
      tipoMovimiento.TTipo,
      data.MVCantidad,
      costoParaKardexLoteDet,
      !calcularCostoPromedio && !esAjusteSinRecalculo,
    );

    await actualizarKardexLote({
      tx,
      kardexLoteId: kardexLote.KLId,
      tipoMovimiento: tipoMovimiento.TTipo,
      cantidad: data.MVCantidad,
      costoUltimo: costoParaKardexLoteDet,
      costoPromedioCalculado: costoPromedioParaLote,
      fechaMovimiento: data.MVFecha,
      preservarCostos: !calcularCostoPromedio && !esAjusteSinRecalculo,
    });

    if (calcularCostoPromedio) {
      await actualizarKardexPadre(
        tx,
        kardex.KId,
        esEntradaCostoCero ? undefined : costoInventarioEntrada,
        esEntradaCostoCero ? undefined : nuevoCostoPromedioCalculado,
      );
    } else {
      await actualizarKardexPadre(tx, kardex.KId);
    }
  }

  return nuevoMovimiento;
}

async function procesarSalida(
  tx: Prisma.TransactionClient,
  kardex: any,
  data: CrearMovimientoDto & { excludeReservationsOfDispatchOrderGId?: number },
  tipoMovimiento: any,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  usuario: string,
  calcularCostoPromedio: boolean,
  costoPromedioKardex: number,
  costoUltimoKardex: number,
  mes: number,
  ano: number,
): Promise<any[]> {
  // 1. Decidir entre salida automática (FIFO) o manual
  if (tipoMovimiento.TAfecta) {
    let movimientosCreados: any[];

    const isManualExit = data.modoSalida === "manual";
    const hasLotesManual = data.lotesManual && data.lotesManual.length > 0;
    const hasSingleLot =
      Boolean(data.MVLote?.trim()) &&
      typeof data.MVLoteNroDocumento === "string" &&
      data.MVLoteNroDocumento.trim().length > 0;

    let lotesManualToUse = data.lotesManual;
    if (isManualExit && !hasLotesManual && hasSingleLot) {
      lotesManualToUse = [
        {
          lote: data.MVLote!,
          nroDocumento: data.MVLoteNroDocumento!.trim(),
          cantidad: data.MVCantidad,
        },
      ];
    }

    if (isManualExit && lotesManualToUse && lotesManualToUse.length > 0) {
      movimientosCreados = await procesarSalidaManual(
        tx,
        kardex.KId,
        data.excludeReservationsOfDispatchOrderGId,
        lotesManualToUse,
        data.MVNroDocumento,
        data.MVTipoMovimientoId,
        data.MVFecha,
        data.MVCostoPrecio || 0,
        data.MVCostoSalida || 0,
        data.MVDescuento || 0,
        data.MVImpuesto || 0,
        organizationId,
        invcaruniId,
        almacenId,
        ciudadId,
        data.MVProveedorId || null,
        data.MVClienteId || null,
        usuario,
        costoPromedioKardex,
        costoUltimoKardex,
        mes,
        ano,
      );
    } else {
      const existenciaTotal = Number(kardex.KExistenciaFin);

      if (existenciaTotal <= 0) {
        throw new Error("Cannot make outputs with zero stock");
      }

      if (data.MVCantidad > existenciaTotal) {
        throw new Error("Insufficient stock in total inventory");
      }

      movimientosCreados = await procesarSalidaFIFO(
        tx,
        kardex.KId,
        data.excludeReservationsOfDispatchOrderGId,
        data.MVCantidad,
        data.MVNroDocumento,
        data.MVTipoMovimientoId,
        data.MVFecha,
        data.MVCostoPrecio || 0,
        data.MVCostoSalida || 0,
        data.MVDescuento || 0,
        data.MVImpuesto || 0,
        organizationId,
        invcaruniId,
        almacenId,
        ciudadId,
        data.MVProveedorId || null,
        data.MVClienteId || null,
        usuario,
        costoPromedioKardex,
        costoUltimoKardex,
        mes,
        ano,
      );
    }

    // 3. Actualizar Kardex padre (solo totales agregados; no actualizar costos en salidas)
    await actualizarKardexPadre(tx, kardex.KId);

    return movimientosCreados;
  }

  // Si no afecta inventario, crear un movimiento simple (similar a entrada pero sin actualizar inventario)
  return [
    await crearMovimientoSinAfectarInventario(
      tx,
      kardex,
      data,
      tipoMovimiento,
      organizationId,
      invcaruniId,
      almacenId,
      ciudadId,
      usuario,
      mes,
      ano,
    ),
  ];
}

async function crearMovimientoSinAfectarInventario(
  tx: Prisma.TransactionClient,
  kardex: any,
  data: CrearMovimientoDto,
  tipoMovimiento: any,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  usuario: string,
  mes: number,
  ano: number,
): Promise<any> {
  // Validar que el lote esté presente para movimientos que no afectan inventario
  if (!data.MVLote?.trim()) {
    throw new Error("Lot identifier is required for this type of movement");
  }

  // Para movimientos que no afectan inventario, crear con el lote y documento del usuario
  // TODO: Arreglar, traer lot y nro document de frontend selector de lotes en vez de nro documento del movimiento
  const kardexLote = await obtenerOCrearKardexLote(
    tx,
    kardex.KId,
    data.MVLote,
    data.MVNroDocumento.toString(),
    ciudadId,
    organizationId,
    invcaruniId,
    almacenId,
    usuario,
    data.MVFecha,
    mes,
    ano,
  );

  let kardexDet = await obtenerOCrearKardexDet(
    tx,
    kardexLote.KLId,
    organizationId,
    invcaruniId,
    almacenId,
    ciudadId,
    data.MVLote,
    data.MVFecha,
    usuario,
    mes,
    ano,
  );

  const siguienteOrgSecuencia = await obtenerSiguienteOrgSecuencia(
    tx,
    organizationId,
  );
  const siguienteSecuencial = await obtenerSiguienteSecuencial(
    tx,
    organizationId,
  );

  return await tx.movkar.create({
    data: {
      MVKardexDetId: kardexDet.KDId,
      MVTipoMovimientoId: data.MVTipoMovimientoId,
      MVLote: data.MVLote,
      MVLoteNroDocumento: kardexLote.KLNroDocumento,
      MVClienteId: data.MVClienteId,
      MVAlmacenId: almacenId,
      MVInvcaruniId: invcaruniId,
      MVOrganizationId: organizationId,
      MVFecha: data.MVFecha,
      MVNroDocumento: data.MVNroDocumento,
      MVCantidad: data.MVCantidad,
      MVCostoPrecio: data.MVCostoPrecio ?? 0,
      MVCostoSalida: data.MVCostoSalida ?? 0,
      MVCostoUltimo: data.MVCostoPrecio ?? 0,
      MVDescuento: data.MVDescuento || 0,
      MVImpuesto: data.MVImpuesto || 0,
      MVOrgSecuencia: siguienteOrgSecuencia,
      MVCiudadId: ciudadId,
      MVSecuencial: siguienteSecuencial,
      MVEsCostoTemporalCero: data.MVEsCostoTemporalCero || false,
      creadoOModificado: new Date(),
      usuario,
    },
  });
}

// ===============================================
// NUEVAS FUNCIONES PARA LÓGICA FIFO Y MANUAL
// ===============================================

async function buscarLotesConInventario(
  tx: Prisma.TransactionClient,
  kardexId: number,
): Promise<any[]> {
  // Buscar todos los lotes con inventario disponible para este kardex
  // Ordenados por fecha de última entrada (FIFO - más antiguo primero)
  const lotesConInventario = await tx.kardexLote.findMany({
    where: {
      KLKardexId: kardexId,
      KLExistenciaFin: {
        gt: 0, // Solo lotes con inventario disponible
      },
    },
    orderBy: [
      {
        KLFechaUltimaEntrada: "asc", // FIFO: más antiguo primero
      },
      {
        KLId: "asc",
      },
    ],
  });

  return lotesConInventario;
}

/**
 * Obtiene la distribución de lotes para una salida usando FIFO
 * SIN crear movimientos de inventario. Solo retorna la propuesta de distribución.
 * @param tx - Cliente de transacción
 * @param organizationId - ID de la organización
 * @param invcaruniId - ID del producto
 * @param almacenId - ID del almacén
 * @param cantidadSolicitada - Cantidad total a distribuir
 * @param skipLotes - Lotes a omitir en esta distribución (mismo producto/kardex; no mezclar SKUs distintos)
 * @param excludeDispatchOrderGId - Optional dispatch order header ID; reservations from this order are excluded when computing available stock
 * @returns Array de objetos con { lote, cantidad } indicando cómo se distribuiría la cantidad
 */
export async function obtenerLotesParaSalida(
  tx: Prisma.TransactionClient,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  cantidadSolicitada: number,
  /** Active working period: only its lot rows are offered. */
  periodo: Periodo,
  /**
   * Units this same order already has on each lot (its other lines). They are
   * subtracted from that lot's availability instead of skipping the lot entirely,
   * so a lot the order already uses can still supply the rest.
   */
  committedInOrder?: Array<{ lote: string; nroDocumento: string; cantidad: number }>,
  excludeDispatchOrderGId?: number,
): Promise<Array<{ lote: string; nroDocumento: string; cantidad: number }>> {
  // 1. Obtener el kardex padre del período activo
  await assertPeriodoAbierto(organizationId, periodo);
  const kardex = await tx.kardex.findFirst({
    where: {
      KOrganizationId: organizationId,
      KInvcaruniId: invcaruniId,
      KAlmacenId: almacenId,
      KMes: periodo.mes,
      KAno: periodo.ano,
    },
  });

  if (!kardex) {
    throw new Error(
      `Kardex record not found for this product in period ${formatPeriodo(periodo)}`,
    );
  }

  // 2. Validar existencia física total
  const existenciaTotal = Number(kardex.KExistenciaFin);
  if (existenciaTotal <= 0) {
    throw new Error("Cannot make outputs with zero stock");
  }

  // 3. Buscar lotes con inventario disponible (ordenados FIFO)
  const lotesDisponibles = await buscarLotesConInventario(tx, kardex.KId);
  const committedFor = (lote: { KLLote: string; KLNroDocumento: string }) =>
    (committedInOrder ?? [])
      .filter(
        (c) => c.lote === lote.KLLote && c.nroDocumento === lote.KLNroDocumento,
      )
      .reduce((sum, c) => sum + Number(c.cantidad), 0);

  if (lotesDisponibles.length === 0) {
    throw new Error("No lots with available inventory");
  }

  // 3.5. Validar existencia disponible total (física - reservada)
  let totalDisponible = 0;
  let totalFisicoEnLotes = 0;
  let totalReservadoEnLotes = 0;
  for (const lote of lotesDisponibles) {
    const reservedQty = await getReservedQuantityByLote(
      lote.KLId,
      organizationId,
      tx,
      excludeDispatchOrderGId,
    );
    const fisico = Number(lote.KLExistenciaFin);
    const committed = committedFor(lote);
    totalFisicoEnLotes += fisico;
    totalReservadoEnLotes += reservedQty + committed;
    const existenciaDisponible = fisico - reservedQty - committed;
    if (existenciaDisponible > 0) {
      totalDisponible += existenciaDisponible;
    }
  }

  // if (totalDisponible <= 0) {
  //   throw new Error(
  //     "Cannot make outputs: all stock is reserved or unavailable",
  //   );
  // }

  if (cantidadSolicitada > totalDisponible) {
    throw new Error(
      `Insufficient stock for this item: on-hand ${totalFisicoEnLotes}, reserved ${totalReservadoEnLotes}, available ${totalDisponible}.`,
    );
  }

  // 4. Distribuir cantidad entre lotes en orden FIFO (usando disponible = físico - reservado)
  const distribucion: Array<{
    lote: string;
    nroDocumento: string;
    cantidad: number;
  }> = [];
  let cantidadRestante = cantidadSolicitada;

  for (const lote of lotesDisponibles) {
    if (cantidadRestante <= 0) break;

    const reservedQty = await getReservedQuantityByLote(
      lote.KLId,
      organizationId,
      tx,
      excludeDispatchOrderGId,
    );
    const existenciaDisponible =
      Number(lote.KLExistenciaFin) - reservedQty - committedFor(lote);
    if (existenciaDisponible <= 0) continue; // Lot fully reserved/used, skip

    const cantidadADescontar = Math.min(cantidadRestante, existenciaDisponible);

    distribucion.push({
      lote: lote.KLLote,
      nroDocumento: lote.KLNroDocumento,
      cantidad: cantidadADescontar,
    });

    cantidadRestante -= cantidadADescontar;
  }

  // 5. Verificar que se pudo completar toda la cantidad solicitada
  if (cantidadRestante > 0) {
    throw new Error(`Insufficient inventory. Shortage: ${cantidadRestante}`);
  }

  return distribucion;
}

/**
 * Row-locks the parent kardex and the given lots (ascending ids, same order as the
 * dispatch-order flow) so an exit and a reservation/dispatch on the same lot can't
 * interleave.
 */
async function lockKardexAndLots(
  tx: Prisma.TransactionClient,
  kardexId: number,
  loteIds: number[],
) {
  await tx.$queryRaw`SELECT "KId" FROM "business"."kardex" WHERE "KId" = ${kardexId} FOR UPDATE`;
  for (const id of [...new Set(loteIds)].sort((a, b) => a - b)) {
    await tx.$queryRaw`SELECT "KLId" FROM "business"."kardex_lote" WHERE "KLId" = ${id} FOR UPDATE`;
  }
}

/**
 * Units of a lot held by ACTIVE dispatch-order reservations (optionally ignoring one
 * order) and the order numbers holding them, for an actionable error message.
 */
async function reservedOnLot(
  tx: Prisma.TransactionClient,
  kardexLoteId: number,
  organizationId: string,
  excludeDispatchOrderGId?: number,
): Promise<{ qty: number; orders: number[] }> {
  const rows = await tx.inventoryReservation.findMany({
    where: {
      IRKardexLoteId: kardexLoteId,
      IROrganizationId: organizationId,
      IREstado: "ACTIVE",
      ...(excludeDispatchOrderGId
        ? { dispatchOrderU: { DOUDispatchOrderGId: { not: excludeDispatchOrderGId } } }
        : {}),
    },
    select: {
      IRCantidadReservada: true,
      dispatchOrderU: { select: { dispatchOrderG: { select: { DOGNro: true } } } },
    },
  });
  return {
    qty: rows.reduce((sum, r) => sum + Number(r.IRCantidadReservada), 0),
    orders: [
      ...new Set(rows.map((r) => r.dispatchOrderU.dispatchOrderG.DOGNro)),
    ].sort((a, b) => a - b),
  };
}

async function procesarSalidaManual(
  tx: Prisma.TransactionClient,
  kardexId: number,
  excludeDispatchOrderGId: number | undefined,
  lotesManual: Array<{ lote: string; nroDocumento: string; cantidad: number }>,
  nroDocumento: string,
  tipoMovimientoId: number,
  fecha: Date,
  costoPrecio: number,
  costoSalida: number,
  descuento: number,
  impuesto: number,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  proveedorId: number | null,
  clienteId: number | null,
  usuario: string,
  costoPromedioKardex: number,
  costoUltimoKardex: number,
  mes: number,
  ano: number,
): Promise<any[]> {
  const movimientosCreados = [];

  // Lock every lot first, then read fresh stock under the lock.
  const lotIds: number[] = [];
  for (const loteEspecificado of lotesManual) {
    const found = await tx.kardexLote.findFirst({
      where: {
        KLKardexId: kardexId,
        KLLote: loteEspecificado.lote,
        KLNroDocumento: loteEspecificado.nroDocumento,
      },
      select: { KLId: true },
    });
    if (found) lotIds.push(found.KLId);
  }
  await lockKardexAndLots(tx, kardexId, lotIds);

  for (const loteEspecificado of lotesManual) {
    const kardexLote = await tx.kardexLote.findFirst({
      where: {
        KLKardexId: kardexId,
        KLLote: loteEspecificado.lote,
        KLNroDocumento: loteEspecificado.nroDocumento,
        KLExistenciaFin: {
          gt: 0,
        },
      },
    });

    if (!kardexLote) {
      throw new Error(
        `Lot ${loteEspecificado.lote} (Doc: ${loteEspecificado.nroDocumento}) not found or has no available inventory`,
      );
    }

    const existenciaLote = Number(kardexLote.KLExistenciaFin);
    if (loteEspecificado.cantidad > existenciaLote) {
      throw new Error(
        `Lot ${loteEspecificado.lote} (Doc: ${loteEspecificado.nroDocumento}) only has ${existenciaLote} units available. Requested: ${loteEspecificado.cantidad}`,
      );
    }

    // Reserved stock belongs to emitted dispatch orders: it cannot be taken out by
    // any other exit (manual adjustment, quality loss, ...).
    const reserved = await reservedOnLot(
      tx,
      kardexLote.KLId,
      organizationId,
      excludeDispatchOrderGId,
    );
    // KLExistenciaFin is re-read per line and earlier lines of this same exit have
    // already been applied to it, so no extra bookkeeping is needed here.
    const libre = existenciaLote - reserved.qty;
    if (loteEspecificado.cantidad > libre) {
      throw new Error(
        `Lot ${loteEspecificado.lote} (Doc: ${loteEspecificado.nroDocumento}): only ${Math.max(0, libre)} of ${existenciaLote} units are free; ${reserved.qty} are reserved by dispatch order(s) #${reserved.orders.join(", #")}. Edit or void those orders first. Requested: ${loteEspecificado.cantidad}`,
      );
    }

    const movimiento = await crearMovimientoPorLote(
      tx,
      kardexLote,
      loteEspecificado.cantidad,
      nroDocumento,
      tipoMovimientoId,
      fecha,
      costoPrecio,
      costoSalida,
      costoUltimoKardex,
      descuento,
      impuesto,
      organizationId,
      invcaruniId,
      almacenId,
      ciudadId,
      proveedorId,
      clienteId,
      usuario,
    );

    movimientosCreados.push(movimiento);
  }

  return movimientosCreados;
}

async function procesarSalidaFIFO(
  tx: Prisma.TransactionClient,
  kardexId: number,
  excludeDispatchOrderGId: number | undefined,
  cantidadSolicitada: number,
  nroDocumento: string,
  tipoMovimientoId: number,
  fecha: Date,
  costoPrecio: number,
  costoSalida: number,
  descuento: number,
  impuesto: number,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  proveedorId: number | null,
  clienteId: number | null,
  usuario: string,
  costoPromedioKardex: number,
  costoUltimoKardex: number,
  mes: number,
  ano: number,
): Promise<any[]> {
  const candidatos = await buscarLotesConInventario(tx, kardexId);
  await lockKardexAndLots(
    tx,
    kardexId,
    candidatos.map((l: any) => l.KLId),
  );
  // Re-read under the lock (FIFO order preserved).
  const lotesDisponibles = await buscarLotesConInventario(tx, kardexId);

  if (lotesDisponibles.length === 0) {
    throw new Error("No lots with available inventory");
  }

  const movimientosCreados = [];
  let cantidadRestante = cantidadSolicitada;
  let totalReservado = 0;
  const ordenesConReserva = new Set<number>();

  for (const lote of lotesDisponibles) {
    if (cantidadRestante <= 0) break;

    // Skip what emitted dispatch orders have reserved on this lot.
    const reserved = await reservedOnLot(
      tx,
      lote.KLId,
      organizationId,
      excludeDispatchOrderGId,
    );
    totalReservado += reserved.qty;
    reserved.orders.forEach((nro) => ordenesConReserva.add(nro));
    const existenciaLote = Number(lote.KLExistenciaFin) - reserved.qty;
    if (existenciaLote <= 0) continue;
    const cantidadADescontar = Math.min(cantidadRestante, existenciaLote);

    const movimiento = await crearMovimientoPorLote(
      tx,
      lote,
      cantidadADescontar,
      nroDocumento,
      tipoMovimientoId,
      fecha,
      costoPrecio,
      costoSalida,
      costoUltimoKardex,
      descuento,
      impuesto,
      organizationId,
      invcaruniId,
      almacenId,
      ciudadId,
      proveedorId,
      clienteId,
      usuario,
    );

    movimientosCreados.push(movimiento);
    cantidadRestante -= cantidadADescontar;
  }

  if (cantidadRestante > 0) {
    throw new Error(
      totalReservado > 0
        ? `Insufficient free inventory. Shortage: ${cantidadRestante}; ${totalReservado} units are reserved by dispatch order(s) #${[...ordenesConReserva].sort((a, b) => a - b).join(", #")}.`
        : `Insufficient inventory. Shortage: ${cantidadRestante}`,
    );
  }

  return movimientosCreados;
}

// ===============================================
// FUNCIONES PARA ACTUALIZACIÓN DE COSTO CERO
// ===============================================

function prevPeriod(mes: number, ano: number): { mes: number; ano: number } {
  if (mes === 1) return { mes: 12, ano: ano - 1 };
  return { mes: mes - 1, ano };
}

/** Purchase / return inventory unit cost that entered the costed pool. */
function costoEntradaUnitario(mov: {
  MVEsCostoTemporalCero: boolean;
  MVCostoUltimo: unknown;
}): number {
  if (mov.MVEsCostoTemporalCero) return 0;
  return Number(mov.MVCostoUltimo || 0);
}

/**
 * Opening seed for a period replay, read straight off the period's own row:
 * units from KExistenciaInicial, value from KValorInicial — the exact closing
 * pool that cerrarMes carried over.
 *
 * It used to fetch the prior period's KCostoPromedio and multiply by the unit
 * count, which reintroduced the rounding baked into that average once per unit
 * (a few dollars per product per period, compounding every close).
 */
function obtenerSemillaAperturaPeriodo(kardex: {
  KExistenciaInicial: unknown;
  KValorInicial: unknown;
}): { openingUnits: number; openingValue: number } {
  const openingUnits = Math.max(0, Number(kardex.KExistenciaInicial));
  if (openingUnits === 0) {
    return { openingUnits: 0, openingValue: 0 };
  }
  return { openingUnits, openingValue: Number(kardex.KValorInicial) };
}

type DetValueAcc = {
  valorEntradas: number;
  valorSalidas: number;
  costoPromedio: number;
};

type LoteValueAcc = {
  valorEntradas: number;
  valorSalidas: number;
  costoPromedio: number;
  existenciaFin: number;
  costoUltimo: number;
};

/**
 * Deterministic chronological replay of cost/value fields for one
 * (org, product, warehouse, period). Existence/qty fields are left alone.
 *
 * The timeline it walks is movements PLUS any CostVariance rows for the period:
 * value-only corrections from invoices that arrived after the reception's
 * period closed. Only their CVValorInventario reaches the cost pool — see the
 * VARIANCE branch below.
 */
export async function recomputarCostosPeriodo(
  tx: Prisma.TransactionClient,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  mes: number,
  ano: number,
): Promise<{ costoPromedioFinal: number; movimientosActualizados: number }> {
  const kardex = await tx.kardex.findFirst({
    where: {
      KOrganizationId: organizationId,
      KInvcaruniId: invcaruniId,
      KAlmacenId: almacenId,
      KMes: mes,
      KAno: ano,
    },
  });

  if (!kardex) {
    return { costoPromedioFinal: 0, movimientosActualizados: 0 };
  }

  const seed = obtenerSemillaAperturaPeriodo(kardex);

  let existenciaCosteada = seed.openingUnits;
  let valorCosteado = seed.openingValue;
  let periodoValorEntradas = 0;
  let periodoValorSalidas = 0;
  let periodoValorAjustes = 0;
  // Seed from the value the period already carries, not from the opening
  // AVERAGE. Entries overwrite it as the walk proceeds, but a period with no
  // entries at all — a variance-only period, which the CostVariance feature
  // made reachable — must keep the last purchase cost it inherited rather than
  // have it replaced by the previous period's average.
  let lastCostoUltimo = Number(kardex.KCostoUltimo || 0);
  // Last average the walk actually produced. With no units left the average is
  // mathematically undefined, and writing 0 would wipe a perfectly good unit
  // cost — see the final write below.
  let lastCostoPromedio = Number(kardex.KCostoPromedio || 0);
  let movimientosActualizados = 0;

  const movimientos = await tx.movkar.findMany({
    where: {
      MVOrganizationId: organizationId,
      MVInvcaruniId: invcaruniId,
      MVAlmacenId: almacenId,
      kardexDet: {
        KDMes: mes,
        KDAno: ano,
      },
    },
    include: {
      tmovkar: { select: { TTipo: true } },
      kardexDet: {
        include: {
          kardexLote: true,
        },
      },
    },
    orderBy: [{ MVFecha: "asc" }, { MVSecuencial: "asc" }],
  });

  // Value-only corrections landing in this period (see CostVariance).
  const variancias = await tx.costVariance.findMany({
    where: {
      CVOrganizationId: organizationId,
      CVInvcaruniId: invcaruniId,
      CVAlmacenId: almacenId,
      CVMes: mes,
      CVAno: ano,
    },
    orderBy: [{ CVFecha: "asc" }, { CVId: "asc" }],
  });

  type ReplayEvent =
    | {
        kind: "movimiento";
        fecha: Date;
        orden: number;
        mov: (typeof movimientos)[number];
      }
    | {
        kind: "variance";
        fecha: Date;
        orden: number;
        variance: (typeof variancias)[number];
      };

  const timeline: ReplayEvent[] = [
    ...movimientos.map(
      (mov): ReplayEvent => ({
        kind: "movimiento",
        fecha: mov.MVFecha,
        orden: mov.MVSecuencial,
        mov,
      }),
    ),
    ...variancias.map(
      (variance): ReplayEvent => ({
        kind: "variance",
        fecha: variance.CVFecha,
        orden: variance.CVId,
        variance,
      }),
    ),
  ];

  timeline.sort((a, b) => {
    const porFecha = a.fecha.getTime() - b.fecha.getTime();
    if (porFecha !== 0) return porFecha;
    // On the same date, variances settle after movements: they correct the
    // value of stock that is already in the pool.
    if (a.kind !== b.kind) return a.kind === "variance" ? 1 : -1;
    return a.orden - b.orden;
  });

  // Lots that still have a pending zero-cost entry (even if fully sold out).
  const uncostedLoteIds = new Set<number>();
  for (const mov of movimientos) {
    if (mov.tmovkar.TTipo === 1 && mov.MVEsCostoTemporalCero) {
      uncostedLoteIds.add(mov.kardexDet.KDKardexLoteId);
    }
  }

  const detAcc = new Map<number, DetValueAcc>();
  const loteAcc = new Map<number, LoteValueAcc>();

  const ensureDet = (detId: number): DetValueAcc => {
    let acc = detAcc.get(detId);
    if (!acc) {
      acc = { valorEntradas: 0, valorSalidas: 0, costoPromedio: 0 };
      detAcc.set(detId, acc);
    }
    return acc;
  };

  const ensureLote = (
    loteId: number,
    existenciaFin: number,
  ): LoteValueAcc => {
    let acc = loteAcc.get(loteId);
    if (!acc) {
      acc = {
        valorEntradas: 0,
        valorSalidas: 0,
        costoPromedio: 0,
        existenciaFin,
        costoUltimo: 0,
      };
      loteAcc.set(loteId, acc);
    }
    return acc;
  };

  // Preload dispatch / factura rows for exits in this period.
  const nroDocsDispatch = Array.from(
    new Set(
      movimientos
        .filter((m) => m.tmovkar.TTipo === 2)
        .map((s) => Number.parseInt(s.MVNroDocumento, 10))
        .filter((n) => !Number.isNaN(n)),
    ),
  );
  const dispatchRowsByKey = new Map<string, Array<{ DOUId: number }>>();
  const facturaRowsByKey = new Map<string, Array<{ FUId: number }>>();
  const dispatchCursorByKey = new Map<string, number>();
  const facturaCursorByKey = new Map<string, number>();

  if (nroDocsDispatch.length > 0) {
    const dispatchCandidates = await tx.dispatchOrderU.findMany({
      where: {
        DOUOrganizationId: organizationId,
        DOUNro: { in: nroDocsDispatch },
      },
      select: {
        DOUId: true,
        DOUNro: true,
        DOUInvcaruniId: true,
        DOULote: true,
        DOUNroDocumento: true,
      },
      orderBy: { DOUId: "asc" },
    });

    for (const row of dispatchCandidates) {
      const key = `${row.DOUNro}-${row.DOUInvcaruniId}-${row.DOULote}-${row.DOUNroDocumento}`;
      const rows = dispatchRowsByKey.get(key) ?? [];
      rows.push({ DOUId: row.DOUId });
      dispatchRowsByKey.set(key, rows);
    }

    const facturaCandidates = await tx.facturau.findMany({
      where: {
        FUOrganizationId: organizationId,
        FUNro: { in: nroDocsDispatch },
        facturag: { FGFacturaDeSaldo: false },
      },
      select: {
        FUId: true,
        FUNro: true,
        FUInvcaruniId: true,
        FULote: true,
        FULoteNroDocumento: true,
      },
      orderBy: { FUId: "asc" },
    });

    for (const row of facturaCandidates) {
      const key = `${row.FUNro}-${row.FUInvcaruniId}-${row.FULote}-${row.FULoteNroDocumento}`;
      const rows = facturaRowsByKey.get(key) ?? [];
      rows.push({ FUId: row.FUId });
      facturaRowsByKey.set(key, rows);
    }
  }

  for (const evento of timeline) {
    if (evento.kind === "variance") {
      // ========== VARIANCE ==========
      // A later-period invoice priced a reception differently from the PO. The
      // reception's own period is already reported and stays frozen, so the
      // correction is recognised here instead. It moves value and never units:
      // existenciaCosteada is untouched by design.
      //
      // CVValorGasto is deliberately NOT added — it belongs to units sold in a
      // closed period, whose COGS can no longer be corrected. Folding it in
      // would overstate the remaining stock by exactly that amount.
      // Tracked apart from KValorEntradas: no goods arrived, so reporting this
      // as an "input" would show negative value against zero units received.
      const valorInventario = Number(evento.variance.CVValorInventario);
      valorCosteado += valorInventario;
      periodoValorAjustes += valorInventario;
      if (existenciaCosteada > 0) {
        lastCostoPromedio =
          Math.round((valorCosteado / existenciaCosteada) * 100) / 100;
      }
      continue;
    }

    const mov = evento.mov;
    const qty = Number(mov.MVCantidad);
    const det = mov.kardexDet;
    const lote = det.kardexLote;
    const detState = ensureDet(det.KDId);
    const loteState = ensureLote(lote.KLId, Number(lote.KLExistenciaFin));

    if (mov.tmovkar.TTipo === 1) {
      // ========== ENTRY ==========
      if (mov.MVEsCostoTemporalCero) {
        await tx.movkar.update({
          where: { MVId: mov.MVId },
          data: { MVCostoSalida: 0 },
        });
        movimientosActualizados += 1;
        continue;
      }

      const unit = costoEntradaUnitario(mov);
      valorCosteado += qty * unit;
      existenciaCosteada += qty;
      periodoValorEntradas += qty * unit;
      lastCostoUltimo = unit;

      const avgEntry =
        existenciaCosteada > 0
          ? Math.round((valorCosteado / existenciaCosteada) * 100) / 100
          : 0;

      if (existenciaCosteada > 0) lastCostoPromedio = avgEntry;

      detState.valorEntradas += qty * unit;
      detState.costoPromedio = avgEntry;
      loteState.valorEntradas += qty * unit;
      loteState.costoPromedio = avgEntry;
      loteState.costoUltimo = unit;

      await tx.movkar.update({
        where: { MVId: mov.MVId },
        data: {
          MVCostoSalida: avgEntry,
          MVCostoUltimo: unit,
        },
      });
      movimientosActualizados += 1;
    } else {
      // ========== EXIT ==========
      const loteUncosted = uncostedLoteIds.has(lote.KLId);
      const avgExit = loteUncosted
        ? 0
        : existenciaCosteada > 0
          ? Math.round((valorCosteado / existenciaCosteada) * 100) / 100
          : 0;

      if (!loteUncosted) {
        // The rate an exit is charged at IS the running average, so remember it
        // before the units leave. An exit from an uncosted lot is charged 0 and
        // says nothing about the average, so it must not overwrite it.
        if (avgExit > 0) lastCostoPromedio = avgExit;
        valorCosteado -= qty * avgExit;
        existenciaCosteada = Math.max(0, existenciaCosteada - qty);
        periodoValorSalidas += qty * avgExit;
        detState.valorSalidas += qty * avgExit;
        loteState.valorSalidas += qty * avgExit;
      }

      detState.costoPromedio = avgExit;
      loteState.costoPromedio = avgExit;

      await tx.movkar.update({
        where: { MVId: mov.MVId },
        data: {
          MVCostoSalida: avgExit,
          MVCostoUltimo: lastCostoUltimo,
        },
      });
      movimientosActualizados += 1;

      if (!loteUncosted) {
        const nroDocDispatch = parseInt(mov.MVNroDocumento, 10);
        if (!Number.isNaN(nroDocDispatch)) {
          const dispatchKey = `${nroDocDispatch}-${mov.MVInvcaruniId}-${mov.MVLote}-${mov.MVLoteNroDocumento}`;
          const dispatchRows = dispatchRowsByKey.get(dispatchKey) ?? [];
          const dispatchCursor = dispatchCursorByKey.get(dispatchKey) ?? 0;
          const dispatchTarget = dispatchRows[dispatchCursor];
          if (dispatchTarget) {
            await tx.dispatchOrderU.update({
              where: { DOUId: dispatchTarget.DOUId },
              data: { DOUCostoPromedio: avgExit },
            });
            dispatchCursorByKey.set(dispatchKey, dispatchCursor + 1);
          }

          const facturaKey = `${nroDocDispatch}-${mov.MVInvcaruniId}-${mov.MVLote}-${mov.MVLoteNroDocumento}`;
          const facturaRows = facturaRowsByKey.get(facturaKey) ?? [];
          const facturaCursor = facturaCursorByKey.get(facturaKey) ?? 0;
          const facturaTarget = facturaRows[facturaCursor];
          if (facturaTarget) {
            await tx.facturau.update({
              where: { FUId: facturaTarget.FUId },
              data: { FUCostoPromedio: avgExit },
            });
            facturaCursorByKey.set(facturaKey, facturaCursor + 1);
          }
        }
      }
    }
  }

  for (const [detId, acc] of detAcc) {
    await tx.kardexDet.update({
      where: { KDId: detId },
      data: {
        KDValorEntradas: acc.valorEntradas,
        KDValorSalidas: acc.valorSalidas,
        KDCostoPromedio: acc.costoPromedio,
      },
    });
  }

  for (const [loteId, acc] of loteAcc) {
    await tx.kardexLote.update({
      where: { KLId: loteId },
      data: {
        KLValorEntradas: acc.valorEntradas,
        KLValorSalidas: acc.valorSalidas,
        KLCostoPromedio: acc.costoPromedio,
        KLCostoUltimo: acc.costoUltimo,
        KLValorCostoPromedio: acc.existenciaFin * acc.costoPromedio,
        KLValorCostoUltimo: acc.existenciaFin * acc.costoUltimo,
      },
    });
  }

  // Selling out does not make a product's unit cost zero — it makes the average
  // undefined. Writing 0 would wipe the rate that inventory adjustments fall
  // back to, that the below-cost sale warning compares against, and that
  // cerrarMes carries into the next period. The incremental path never zeroes
  // it either (exits leave KCostoPromedio untouched), so keeping the last
  // computed average is also what makes the two paths agree.
  //
  // Inventory VALUE is unaffected: KLValorCostoPromedio below multiplies by
  // existenciaCosteada, so zero stock still reports zero value.
  const costoPromedioFinal =
    existenciaCosteada > 0
      ? Math.round((valorCosteado / existenciaCosteada) * 100) / 100
      : lastCostoPromedio;

  await tx.kardex.update({
    where: { KId: kardex.KId },
    data: {
      KValorEntradas: periodoValorEntradas,
      KValorSalidas: periodoValorSalidas,
      KValorAjustes: periodoValorAjustes,
      KCostoPromedio: costoPromedioFinal,
      KCostoUltimo: lastCostoUltimo,
      KLValorCostoPromedio: existenciaCosteada * costoPromedioFinal,
      KLValorCostoUltimo: existenciaCosteada * lastCostoUltimo,
    },
  });

  return { costoPromedioFinal, movimientosActualizados };
}

async function crearMovimientoPorLote(
  tx: Prisma.TransactionClient,
  kardexLote: any,
  cantidad: number,
  nroDocumento: string,
  tipoMovimientoId: number,
  fecha: Date,
  costoPrecio: number,
  costoSalida: number,
  costoUltimoKardex: number,
  descuento: number,
  impuesto: number,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  proveedorId: number | null,
  clienteId: number | null,
  usuario: string,
): Promise<any> {
  let kardexDet = await obtenerOCrearKardexDet(
    tx,
    kardexLote.KLId,
    organizationId,
    invcaruniId,
    almacenId,
    ciudadId,
    kardexLote.KLLote,
    fecha,
    usuario,
    kardexLote.KLMes,
    kardexLote.KLAno,
  );

  const siguienteOrgSecuencia = await obtenerSiguienteOrgSecuencia(
    tx,
    organizationId,
  );
  const siguienteSecuencial = await obtenerSiguienteSecuencial(
    tx,
    organizationId,
  );

  const loteUncosted = await esLoteUncosted(tx, kardexLote.KLId);
  const costoSalidaEfectivo = loteUncosted ? 0 : costoSalida;

  const nuevoMovimiento = await tx.movkar.create({
    data: {
      MVKardexDetId: kardexDet.KDId,
      MVTipoMovimientoId: tipoMovimientoId,
      MVLote: kardexLote.KLLote,
      MVLoteNroDocumento: kardexLote.KLNroDocumento,
      MVProveedorId: proveedorId,
      MVClienteId: clienteId,
      MVAlmacenId: almacenId,
      MVInvcaruniId: invcaruniId,
      MVOrganizationId: organizationId,
      MVFecha: fecha,
      MVNroDocumento: nroDocumento,
      MVCantidad: cantidad,
      MVCostoPrecio: costoPrecio,
      MVCostoSalida: costoSalidaEfectivo,
      MVCostoUltimo: costoUltimoKardex,
      MVDescuento: descuento,
      MVImpuesto: impuesto,
      MVOrgSecuencia: siguienteOrgSecuencia,
      MVCiudadId: ciudadId,
      MVSecuencial: siguienteSecuencial,
      usuario,
      creadoOModificado: new Date(),
    },
  });

  await actualizarKardexDet(tx, kardexDet.KDId, 2, cantidad, costoSalidaEfectivo);

  await actualizarKardexLote({
    tx,
    kardexLoteId: kardexLote.KLId,
    tipoMovimiento: 2,
    cantidad: cantidad,
    costoUltimo: costoUltimoKardex,
    costoPromedioCalculado: costoSalidaEfectivo,
  });

  return nuevoMovimiento;
}

export async function actualizarCostoEntrada(
  organizationId: string,
  movimientoId: number,
  nuevoCosto: number,
  mes: number,
  ano: number,
) {
  return prisma.$transaction(async (tx) =>
    actualizarCostoEntradaConTx(
      tx,
      organizationId,
      movimientoId,
      nuevoCosto,
      mes,
      ano,
    ),
  );
}

/**
 * Corrects the source unit cost of an inventory entry, then chronologically
 * replays its period so arrival order does not matter.
 *
 * Only valid when the entry belongs to the period being replayed: rewriting an
 * entry that lives in an earlier period would change numbers that period has
 * already reported. The caller checks that (see the entry/active period branch
 * in registrarPayableInvoiceFromPackageLists) and uses a CostVariance instead.
 * `entryMes`/`entryAno` are returned so the caller can make that decision from
 * a single read.
 *
 * Runs inside an existing transaction so a payable invoice can re-cost all of
 * its package-list entries atomically.
 */
export async function actualizarCostoEntradaConTx(
  tx: Prisma.TransactionClient,
  organizationId: string,
  movimientoId: number,
  nuevoCosto: number,
  mes: number,
  ano: number,
  options?: { skipReplay?: boolean },
) {
  await validarMesCerrado(mes, ano, organizationId);

  const movimiento = await tx.movkar.findUnique({
    where: { MVId: movimientoId },
    include: {
      tmovkar: true,
      kardexDet: { select: { KDMes: true, KDAno: true } },
    },
  });

  if (!movimiento) {
    throw new Error("Movement not found");
  }

  if (movimiento.tmovkar.TTipo !== 1) {
    throw new Error("Only entries can be updated");
  }

  // Persist source cost only; the period replay derives averages and exit COGS.
  // MVEsCostoTemporalCero is cleared for the benefit of pre-refactor rows that
  // still carry it; entries created since always have a real cost already.
  await tx.movkar.update({
    where: { MVId: movimientoId },
    data: {
      MVCostoUltimo: nuevoCosto,
      MVEsCostoTemporalCero: false,
    },
  });

  const base = {
    movimientoActualizado: movimiento.MVOrgSecuencia,
    nuevoCosto,
    invcaruniId: movimiento.MVInvcaruniId,
    almacenId: movimiento.MVAlmacenId,
    entryMes: movimiento.kardexDet.KDMes,
    entryAno: movimiento.kardexDet.KDAno,
  };

  if (options?.skipReplay) {
    return {
      ...base,
      nuevoCostoPromedioPonderado: 0,
      salidasActualizadas: 0,
    };
  }

  const replay = await recomputarCostosPeriodo(
    tx,
    organizationId,
    movimiento.MVInvcaruniId,
    movimiento.MVAlmacenId,
    mes,
    ano,
  );

  return {
    ...base,
    nuevoCostoPromedioPonderado: replay.costoPromedioFinal,
    salidasActualizadas: replay.movimientosActualizados,
  };
}

export type EntradaParaCosteo = {
  invcaruniId: number;
  almacenId: number;
  entryMes: number;
  entryAno: number;
  lote: string;
  loteNroDocumento: string;
  /**
   * The unit cost these goods actually entered inventory at. A packing list
   * carries no prices, so this movement is the record of what the reception
   * cost — the invoice compares its own unit price against it to decide whether
   * anything needs recalculating.
   *
   * Stable across replays: recomputarCostosPeriodo rewrites entries with the
   * same value it read. Legacy zero-cost receptions correctly report 0.
   */
  costoEntrada: number;
};

/**
 * Reads the entries an invoice is about to price: the period each belongs to,
 * its product/warehouse/lot, and the cost it entered at. Batched, because the
 * costing branch needs this for every line before it can decide between doing
 * nothing, replaying the period, or raising a CostVariance.
 */
export async function leerEntradasParaCosteo(
  tx: Prisma.TransactionClient,
  movimientoIds: number[],
): Promise<Map<number, EntradaParaCosteo>> {
  const porMovkarId = new Map<number, EntradaParaCosteo>();
  if (movimientoIds.length === 0) return porMovkarId;

  const movimientos = await tx.movkar.findMany({
    where: { MVId: { in: movimientoIds } },
    select: {
      MVId: true,
      MVInvcaruniId: true,
      MVAlmacenId: true,
      MVLote: true,
      MVLoteNroDocumento: true,
      MVCostoUltimo: true,
      kardexDet: { select: { KDMes: true, KDAno: true } },
    },
  });

  for (const movimiento of movimientos) {
    porMovkarId.set(movimiento.MVId, {
      invcaruniId: movimiento.MVInvcaruniId,
      almacenId: movimiento.MVAlmacenId,
      entryMes: movimiento.kardexDet.KDMes,
      entryAno: movimiento.kardexDet.KDAno,
      lote: movimiento.MVLote,
      loteNroDocumento: movimiento.MVLoteNroDocumento,
      costoEntrada: Number(movimiento.MVCostoUltimo ?? 0),
    });
  }

  return porMovkarId;
}

/**
 * Units of a specific reception lot still on hand in the given period. The lot
 * is identified the way package-list receptions write it: KLLote = purchase
 * order number, KLNroDocumento = package-list number.
 *
 * Returns 0 when no row exists, which is the correct answer: a lot whose
 * balance reached zero is not carried into the next period by cerrarMes.
 */
export async function obtenerExistenciaLoteRecepcion(
  tx: Prisma.TransactionClient,
  organizationId: string,
  invcaruniId: number,
  almacenId: number,
  mes: number,
  ano: number,
  lote: string,
  loteNroDocumento: string,
): Promise<number> {
  const kardexLote = await tx.kardexLote.findFirst({
    where: {
      KLOrganizationId: organizationId,
      KLInvcaruniId: invcaruniId,
      KAlmacenId: almacenId,
      KLLote: lote,
      KLNroDocumento: loteNroDocumento,
      KLMes: mes,
      KLAno: ano,
    },
    select: { KLExistenciaFin: true },
  });

  return Math.max(0, Number(kardexLote?.KLExistenciaFin ?? 0));
}
