import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../core/db";
import {
  BuscarMovimientosOptions,
  CrearMovimientoDto,
  ValidarExistenciasDto,
} from "./movkar.validator";

// ===============================================
// SERVICIOS DE CONSULTA
// ===============================================

// Función para obtener costo promedio (para uso del frontend)
export const obtenerCostoPromedioProducto = async (
  tx: Prisma.TransactionClient,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
) => {
  const kardex = await tx.kardex.findFirst({
    where: {
      KOrganizacionId: organizacionId,
      KInvcaruniId: invcaruniId,
      KAlmacenId: almacenId,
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
  options: BuscarMovimientosOptions & { organizacionId: string },
) => {
  const {
    page,
    limit,
    search,
    organizacionId,
    tipoMovimiento,
    fechaInicio,
    fechaFin,
    kardexLoteId,
    proveedorId,
    clienteId,
    nroDocumento,
  } = options;

  const skip = (page - 1) * limit;

  const where: Prisma.MovkarWhereInput = {
    MVOrganizacionId: organizacionId,
  };

  // Filtros opcionales
  if (tipoMovimiento) {
    where.MVTipoMovimientoId = Number(tipoMovimiento);
  }

  if (fechaInicio && fechaFin) {
    where.MVFecha = {
      gte: fechaInicio,
      lte: fechaFin,
    };
  }

  if (proveedorId) {
    where.MVProveedorId = proveedorId;
  }

  if (clienteId) {
    where.MVClienteId = clienteId;
  }

  if (nroDocumento) {
    where.MVNroDocumento = nroDocumento.toString();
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
    ];
  }

  const [items, total] = await prisma.$transaction([
    prisma.movkar.findMany({
      where,
      skip,
      take: limit,
      orderBy: { MVFecha: "desc" },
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
            CKOrigen: true,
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

  return { movimientos: items, total };
};

export const obtenerMovimientoPorId = async (
  id: number,
  organizacionId: string,
) => {
  return prisma.movkar.findFirst({
    where: {
      MVId: id,
      MVOrganizacionId: organizacionId,
    },
    include: {
      tmovkar: true,
      invcaruni: true,
      almacen: true,
      organizacion: true,
      mproved: true,
      cltemae: true,
      ciudad: true,
    },
  });
};

export const obtenerMovimientoPorSecuencial = async (
  secuencial: number,
  organizacionId: string,
) => {
  const movimiento = await prisma.movkar.findFirst({
    where: {
      MVOrgSecuencia: secuencial,
      MVOrganizacionId: organizacionId,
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
          CKOrigen: true,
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
      organizacion: {
        select: {
          id: true,
          nombre: true,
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
  organizacionId: string,
  tx?: Prisma.TransactionClient,
) => {
  const client = tx || prisma;
  const tipoMovimiento = await client.tmovkar.findFirst({
    where: {
      TId: tipoMovimientoId,
      TOrganizacionId: organizacionId,
    },
  });

  if (!tipoMovimiento) {
    throw new Error("Transaction not registered");
  }

  return tipoMovimiento;
};

export const validarExistencias = async (
  data: ValidarExistenciasDto & {
    organizacionId: string;
    invcaruniId: number;
    almacenId: number;
  },
) => {
  const { tipoMovimiento, organizacionId, invcaruniId, almacenId } = data;

  // Solo validar para salidas (tipo 2)
  if (tipoMovimiento !== 2) {
    return { valido: true, existenciaActual: 0 };
  }

  // NUEVA LÓGICA: Buscar en Kardex padre para obtener existencias totales
  const kardex = await prisma.kardex.findFirst({
    where: {
      KOrganizacionId: organizacionId,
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
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  nroDocumento?: string,
): Promise<number> => {
  const whereClause: any = {
    MVOrganizacionId: organizacionId,
    MVInvcaruniId: invcaruniId,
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

  return ultimoMovimiento?.MVLote || 0;
};

export const validarMesCerrado = async (
  fecha: Date,
  organizacionId: string,
) => {
  // Validación del mes cerrado similar a líneas 314-318 del COBOL
  const mes = fecha.getMonth() + 1;
  const ano = fecha.getFullYear() % 100;

  // Por ahora retorna true, implementar lógica de CONTMS cuando esté disponible
  return true;
};

export const validarProveedorCliente = async (
  tipoMovimiento: any,
  proveedorId: number | null,
  clienteId: number | null,
  organizacionId: string,
  tx?: Prisma.TransactionClient,
) => {
  const client = tx || prisma;
  // Validación según TRequiere y TTipo (líneas 615-629 del COBOL)
  if (tipoMovimiento.TTipo === 1) {
    // Es entrada, requiere proveedor
    if (!proveedorId) {
      throw new Error("Supplier required for this type of movement");
    }

    const proveedor = await client.mproved.findFirst({
      where: {
        MPId: proveedorId,
        MPOrganizacionId: organizacionId,
      },
    });

    if (!proveedor) {
      throw new Error("Supplier not registered");
    }
  } else {
    // Es salida, requiere cliente
    if (!clienteId) {
      throw new Error("Client required for this type of movement");
    }

    const cliente = await client.cltemae.findFirst({
      where: {
        CId: clienteId,
        COrganizacionId: organizacionId,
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
    organizacionId: string;
  },
  usuario: string,
  devolucionDeCliente: boolean,
) => {
  const { organizacionId, invcaruniId, almacenId, ciudadId } = data;

  // 1. Validar tipo de movimiento (líneas 348-356 del COBOL)
  const tipoMovimiento = await validarTipoMovimiento(
    data.MVTipoMovimientoId,
    organizacionId,
    tx,
  );

  const calcularCostoPromedio = tipoMovimiento.TRecalcular;

  // 2. Validar mes cerrado (líneas 314-318 del COBOL)
  await validarMesCerrado(data.MVFecha, organizacionId);

  // 3. Obtener o crear kardex padre (producto-almacén)
  const kardex = await obtenerOCrearKardex(
    tx,
    organizacionId,
    invcaruniId,
    almacenId,
    usuario,
  );

  // 4. Validar proveedor/cliente según tipo
  if (!devolucionDeCliente) {
    await validarProveedorCliente(
      tipoMovimiento,
      data.MVProveedorId || null,
      data.MVClienteId || null,
      organizacionId,
      tx,
    );
  }

  // 5. Validar que el producto no sea padre con variantes
  await validarProductoNoEsPadreConVariantes(tx, invcaruniId);

  // 6. NUEVA LÓGICA: Separar flujo por tipo de movimiento
  if (tipoMovimiento.TTipo === 1) {
    // ============ ENTRADA ============
    return await procesarEntrada(
      tx,
      kardex,
      data,
      tipoMovimiento,
      organizacionId,
      invcaruniId,
      almacenId,
      ciudadId,
      usuario,
      calcularCostoPromedio,
      devolucionDeCliente,
    );
  } else {
    // ============ SALIDA ============
    // Para salidas, usar el costo promedio del kardex padre si no se proporciona costo
    const costoPromedio = await obtenerCostoPromedioKardex(
      tx,
      organizacionId,
      invcaruniId,
      almacenId,
    );

    // Pre-llenar el costo con el costo promedio del kardex
    const dataConCosto = {
      ...data,
      MVCostoSalida: costoPromedio,
    };

    return await procesarSalida(
      tx,
      kardex,
      dataConCosto,
      tipoMovimiento,
      organizacionId,
      invcaruniId,
      almacenId,
      ciudadId,
      usuario,
      calcularCostoPromedio,
    );
  }
};

export const crearMovimiento = async (
  data: CrearMovimientoDto & {
    organizacionId: string;
  },
  usuario: string,
  devolucionDeCliente: boolean,
) => {
  return prisma.$transaction(async (tx) => {
    return await crearMovimientoConTx(tx, data, usuario, devolucionDeCliente);
  });
};

// ===============================================
// FUNCIONES AUXILIARES
// ===============================================

// Función para obtener el costo promedio del kardex padre
async function obtenerCostoPromedioKardex(
  tx: Prisma.TransactionClient,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
): Promise<number> {
  const kardex = await tx.kardex.findFirst({
    where: {
      KOrganizacionId: organizacionId,
      KInvcaruniId: invcaruniId,
      KAlmacenId: almacenId,
    },
    select: {
      KCostoPromedio: true,
    },
  });

  return Number(kardex?.KCostoPromedio || 0);
}

async function obtenerOCrearKardex(
  tx: Prisma.TransactionClient,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  usuario: string,
) {
  const hoy = new Date();
  const mes = hoy.getMonth() + 1;
  const ano = hoy.getFullYear() % 100;

  // Buscar kardex padre existente
  let kardex = await tx.kardex.findFirst({
    where: {
      KOrganizacionId: organizacionId,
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
      organizacionId,
    );

    kardex = await tx.kardex.create({
      data: {
        KOrganizacionId: organizacionId,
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
  lote: number,
  nroDocumento: string,
  ciudadId: number,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  usuario: string,
) {
  const hoy = new Date();
  const mes = hoy.getMonth() + 1;
  const ano = hoy.getFullYear() % 100;
  // Buscar kardex lote existente
  let kardexLote = await tx.kardexLote.findFirst({
    where: {
      KLKardexId: kardexId,
      KLLote: lote,
      KLNroDocumento: nroDocumento,
      KLCiudadId: ciudadId,
      KLOrganizacionId: organizacionId,
      KLMes: mes,
      KLAno: ano,
    },
  });

  if (!kardexLote) {
    // Crear kardex lote si no existe (líneas 923-934 del COBOL)
    kardexLote = await tx.kardexLote.create({
      data: {
        KLOrganizacionId: organizacionId,
        KLKardexId: kardexId,
        KLCiudadId: ciudadId,
        KLInvcaruniId: invcaruniId,
        KAlmacenId: almacenId,
        KLLote: lote,
        KLNroDocumento: nroDocumento, // Differentiate by document number
        KLMes: mes,
        KLAno: ano,
        // TODO: revisar si se debe setear el valor por defecto
        KLFechaUltimaEntrada: new Date(), // Campo requerido para FIFO
        usuario,
      },
    });
  }

  return kardexLote;
}

async function obtenerOCrearKardexDet(
  tx: Prisma.TransactionClient,
  kardexLoteId: number,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  lote: number,
  fecha: Date,
  usuario: string,
) {
  // Buscar kardex detallado existente para la fecha (optimizado con nuevo constraint)
  const hoy = new Date();
  const mes = hoy.getMonth() + 1;
  const ano = hoy.getFullYear() % 100;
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
        KDOrganizacionId: organizacionId,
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
  organizacionId: string,
): Promise<number> {
  const ultimoKardex = await tx.kardex.findFirst({
    where: { KOrganizacionId: organizacionId },
    orderBy: { KOrgSecuencia: "desc" },
  });

  return (ultimoKardex?.KOrgSecuencia || 0) + 1;
}

async function obtenerSiguienteOrgSecuencia(
  tx: Prisma.TransactionClient,
  organizacionId: string,
): Promise<number> {
  const ultimoMovimiento = await tx.movkar.findFirst({
    where: { MVOrganizacionId: organizacionId },
    orderBy: { MVOrgSecuencia: "desc" },
  });

  return (ultimoMovimiento?.MVOrgSecuencia || 0) + 1;
}

async function obtenerSiguienteSecuencial(
  tx: Prisma.TransactionClient,
  organizacionId: string,
): Promise<number> {
  const ultimoMovimiento = await tx.movkar.findFirst({
    where: { MVOrganizacionId: organizacionId },
    orderBy: { MVSecuencial: "desc" },
  });

  return (ultimoMovimiento?.MVSecuencial || 0) + 1;
}

async function actualizarKardexLote({
  tx,
  kardexLoteId,
  tipoMovimiento,
  cantidad,
  costo,
  costoPromedio,
  fechaMovimiento,
}: {
  tx: Prisma.TransactionClient;
  kardexLoteId: number;
  tipoMovimiento: number;
  cantidad: number;
  costoPromedio: number;
  costo?: number;
  fechaMovimiento?: Date;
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
  const valorInvCostoUltimo = Number(kardexLote.KLValorCostoUltimo);
  const valorInvCostoPromedio = Number(kardexLote.KLValorCostoPromedio);
  const costoPromedioActual = Number(kardexLote.KLCostoPromedio);

  if (tipoMovimiento === 1) {
    // Entrada (líneas 937-948 del COBOL - ACTU-KARL)
    // IMPORTANTE: Acepta costo 0 para entradas temporales sin costo
    const costoFinal = costo !== undefined ? costo : 0;
    const nuevaExistencia = existenciaActual + cantidad;
    const nuevoValorEntradas = valorEntradasActual + cantidad * costoFinal;

    // En el kardex lote, el valor costo promedio es el mismo que el costo ultimo, que seria el costo de la entrada que da el usuario

    // Calcular valor costo promedio
    const nuevoValorCostoPromedio = nuevaExistencia * costoFinal;
    const nuevoValorCostoUltimo = nuevaExistencia * costoFinal;

    await tx.kardexLote.update({
      where: { KLId: kardexLoteId },
      data: {
        KLExistenciaFin: nuevaExistencia,
        KLEntradas: entradasActuales + cantidad,
        KLValorEntradas: nuevoValorEntradas,
        KLCostoUltimo: costoFinal,
        KLCostoPromedio: costoFinal,
        KLValorCostoUltimo: nuevoValorCostoUltimo,
        KLValorCostoPromedio: nuevoValorCostoPromedio,
        // Actualizar fecha de última entrada solo para entradas
        ...(fechaMovimiento && { KLFechaUltimaEntrada: fechaMovimiento }),
      },
    });
  } else {
    // Salida (líneas 949-960 del COBOL)
    const nuevaExistencia = existenciaActual - cantidad;
    const nuevoValorSalidas = valorSalidasActual + cantidad * costoPromedio;

    // Calcular valor costo promedio
    // TODO: usar costo ultimo
    const nuevoValorCostoPromedio = nuevaExistencia * costoPromedio;
    const nuevoValorCostoUltimo = nuevaExistencia * costoPromedio;

    await tx.kardexLote.update({
      where: { KLId: kardexLoteId },
      data: {
        KLExistenciaFin: nuevaExistencia,
        KLSalidas: salidasActuales + cantidad,
        KLValorSalidas: nuevoValorSalidas,
        KLValorCostoUltimo: nuevoValorCostoUltimo,
        KLCostoPromedio: costoPromedio,
        KLValorCostoPromedio: nuevoValorCostoPromedio,
      },
    });
  }
}

// Función única para calcular el costo promedio ponderado del inventario
async function calcularCostoPromedioPonderado(
  tx: Prisma.TransactionClient,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
): Promise<number> {
  // Obtener todos los lotes disponibles con sus existencias y costos
  const lotesDisponibles = await tx.kardexLote.findMany({
    where: {
      kardex: {
        KOrganizacionId: organizacionId,
        KInvcaruniId: invcaruniId,
        KAlmacenId: almacenId,
      },
      KLExistenciaFin: {
        gt: 0, // Solo lotes con existencia
      },
    },
    select: {
      KLExistenciaFin: true,
      KLValorEntradas: true,
      KLValorSalidas: true,
      KLCostoPromedio: true,
    },
  });

  if (lotesDisponibles.length === 0) {
    return 0;
  }

  // Calcular el costo promedio ponderado
  let valorTotalEntradas = 0;
  let valorTotalSalidas = 0;
  let existenciasFinales = 0;

  for (const lote of lotesDisponibles) {
    valorTotalEntradas += Number(lote.KLValorEntradas);
    valorTotalSalidas += Number(lote.KLValorSalidas);
    existenciasFinales += Number(lote.KLExistenciaFin);
  }

  const valorTotalInventario = valorTotalEntradas - valorTotalSalidas;

  // Costo promedio ponderado = (Entradas × precio - Salidas × costo) / Existencias finales
  return existenciasFinales > 0 ? valorTotalInventario / existenciasFinales : 0;
}

async function actualizarKardexPadre(
  tx: Prisma.TransactionClient,
  kardexId: number,
  calcularCostoPromedio: boolean = false,
  costoUltimo?: number,
) {
  // Sumar todos los lotes para actualizar el kardex padre
  // TODO: usar este campo totales en vez de volver a llamar kardexLote
  const totales = await tx.kardexLote.aggregate({
    where: { KLKardexId: kardexId },
    _sum: {
      KLExistenciaFin: true,
      KLEntradas: true,
      KLSalidas: true,
      KLValorEntradas: true,
      KLValorSalidas: true,
    },
  });

  // Calcular costo promedio solo para entradas que afectan inventario
  let costoPromedio = 0;
  console.log("calcularCostoPromedio", calcularCostoPromedio);
  if (calcularCostoPromedio) {
    // Obtener fechas del mes actual
    const hoy = new Date();
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    const finMes = new Date(
      hoy.getFullYear(),
      hoy.getMonth() + 1,
      0,
      23,
      59,
      59,
    );

    // Obtener kardex padre para acceder a sus relaciones
    const kardexPadre = await tx.kardex.findUnique({
      where: { KId: kardexId },
      select: {
        KInvcaruniId: true,
        KAlmacenId: true,
        KOrganizacionId: true,
        KExistenciaFin: true,
      },
    });

    if (kardexPadre) {
      costoPromedio = await calcularCostoPromedioPonderado(
        tx,
        kardexPadre.KOrganizacionId,
        kardexPadre.KInvcaruniId,
        kardexPadre.KAlmacenId,
      );
    }
  }

  await tx.kardex.update({
    where: { KId: kardexId },
    data: {
      KExistenciaFin: totales._sum.KLExistenciaFin || 0,
      KEntradas: totales._sum.KLEntradas || 0,
      KSalidas: totales._sum.KLSalidas || 0,
      KValorEntradas: totales._sum.KLValorEntradas || 0,
      KValorSalidas: totales._sum.KLValorSalidas || 0,
      // KCostoPromedio: costoPromedio,
      ...(calcularCostoPromedio && { KCostoPromedio: costoPromedio }),
      ...(costoUltimo && { KCostoUltimo: costoUltimo }),
      // KCostoUltimo: ultimoLote?.KLCostoUltimo || 0,
      ...(calcularCostoPromedio && {
        KLValorCostoPromedio:
          costoPromedio * Number(totales._sum.KLExistenciaFin || 0),
      }),
      ...(costoUltimo && {
        KLValorCostoUltimo:
          costoUltimo * Number(totales._sum.KLExistenciaFin || 0),
      }),
      // KLValorCostoUltimo:
      //   Number(ultimoLote?.KLCostoUltimo || 0) *
      //   Number(totales._sum.KLExistenciaFin || 0),
    },
  });
}

async function actualizarKardexDet(
  tx: Prisma.TransactionClient,
  kardexDetId: number,
  tipoMovimiento: number,
  cantidad: number,
  costo: number,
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
        KDCostoUltimo: costo,
        KDCostoPromedio: costo,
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

/**
 * Determina si dos productos pueden compartir el mismo lote y número de documento.
 * Los productos pueden compartir lotes si:
 * - Son el mismo producto
 * - Son variantes del mismo producto padre
 * - Uno es el padre del otro
 */
async function productosPuedenCompartirLote(
  tx: Prisma.TransactionClient,
  productoId1: number,
  productoId2: number,
): Promise<boolean> {
  // Si es el mismo producto, siempre permitir
  if (productoId1 === productoId2) {
    return true;
  }

  // Obtener información de variantes de ambos productos
  const [p1, p2] = await Promise.all([
    tx.invcaruni.findUnique({
      where: { CKId: productoId1 },
      select: { CKId: true, CKProductoPadreId: true },
    }),
    tx.invcaruni.findUnique({
      where: { CKId: productoId2 },
      select: { CKId: true, CKProductoPadreId: true },
    }),
  ]);

  if (!p1 || !p2) {
    return false;
  }

  // Ambos son variantes del mismo padre
  if (p1.CKProductoPadreId && p2.CKProductoPadreId) {
    return p1.CKProductoPadreId === p2.CKProductoPadreId;
  }

  // Uno es el padre del otro
  if (p1.CKId === p2.CKProductoPadreId || p2.CKId === p1.CKProductoPadreId) {
    return true;
  }

  return false;
}

/**
 * Valida que un producto no sea un producto padre con variantes existentes.
 * Si el producto tiene variantes, no se permiten movimientos de inventario
 * porque deben hacerse sobre las variantes específicas.
 */
async function validarProductoNoEsPadreConVariantes(
  tx: Prisma.TransactionClient,
  invcaruniId: number,
): Promise<void> {
  const producto = await tx.invcaruni.findUnique({
    where: { CKId: invcaruniId },
    select: {
      CKDescripcion: true,
      _count: {
        select: { variantes: true },
      },
    },
  });

  if (!producto) {
    throw new Error("Product not found");
  }

  if (producto._count.variantes > 0) {
    throw new Error(
      `Cannot create inventory movements for "${producto.CKDescripcion}" because it is a parent product with ${producto._count.variantes} variant(s). Please select a specific variant instead.`,
    );
  }
}

async function procesarEntrada(
  tx: Prisma.TransactionClient,
  kardex: any,
  data: CrearMovimientoDto & { MVLoteNroDocumento?: string },
  tipoMovimiento: any,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  usuario: string,
  calcularCostoPromedio: boolean,
  isReturn: boolean,
): Promise<any> {
  // Validar que el lote esté presente para entradas
  if (!data.MVLote) {
    throw new Error("Lot number is required for entries");
  }

  // Validar que no exista otro producto con el mismo lote y número de documento en el mismo almacén
  const existingMovementWithDifferentProduct = await tx.movkar.findFirst({
    where: {
      MVLote: data.MVLote,
      MVNroDocumento: data.MVNroDocumento,
      MVOrganizacionId: organizacionId,
      MVAlmacenId: almacenId,
      MVInvcaruniId: {
        not: invcaruniId, // Diferente producto
      },
    },
    select: {
      MVId: true,
      MVInvcaruniId: true,
      invcaruni: {
        select: {
          CKDescripcion: true,
        },
      },
    },
  });

  if (existingMovementWithDifferentProduct) {
    // Verificar si los productos pueden compartir el lote (variantes del mismo padre)
    const puedenCompartir = await productosPuedenCompartirLote(
      tx,
      invcaruniId,
      existingMovementWithDifferentProduct.MVInvcaruniId,
    );

    if (!puedenCompartir) {
      throw new Error(
        `Lot "${data.MVLote}" with document number "${data.MVNroDocumento}" is already assigned to a different product (${existingMovementWithDifferentProduct.invcaruni.CKDescripcion}) in this warehouse. Please use a different lot number or document number.`,
      );
    }
  }

  // 1. Crear o obtener KardexLote específico con el lote del usuario
  const kardexLote = await obtenerOCrearKardexLote(
    tx,
    kardex.KId,
    data.MVLote,
    isReturn ? data.MVLoteNroDocumento! : data.MVNroDocumento,
    ciudadId,
    organizacionId,
    invcaruniId,
    almacenId,
    usuario,
  );

  // 2. Obtener o crear KardexDet (por fecha)
  let kardexDet = await obtenerOCrearKardexDet(
    tx,
    kardexLote.KLId,
    organizacionId,
    invcaruniId,
    almacenId,
    ciudadId,
    data.MVLote,
    data.MVFecha,
    usuario,
  );

  // 3. Generar secuencias para el movimiento
  const siguienteOrgSecuencia = await obtenerSiguienteOrgSecuencia(
    tx,
    organizacionId,
  );
  const siguienteSecuencial = await obtenerSiguienteSecuencial(
    tx,
    organizacionId,
  );

  // 4. Crear el movimiento con los datos exactos del usuario
  const nuevoMovimiento = await tx.movkar.create({
    data: {
      MVKardexDetId: kardexDet.KDId,
      MVCiudadId: ciudadId,
      MVTipoMovimientoId: data.MVTipoMovimientoId,
      MVLote: data.MVLote, // Usar lote exacto del usuario
      MVLoteNroDocumento: data.MVLoteNroDocumento
        ? data.MVLoteNroDocumento
        : data.MVNroDocumento,
      MVAlmacenId: almacenId,
      MVInvcaruniId: invcaruniId,
      MVProveedorId: data.MVProveedorId,
      MVOrganizacionId: organizacionId,
      MVFecha: data.MVFecha,
      MVPedido: data.MVPedido,
      MVNroDocumento: data.MVNroDocumento, // Usar nroDocumento separado
      MVCantidad: data.MVCantidad,
      MVCostoPrecio: data.MVCostoPrecio ?? 0,
      MVCostoSalida: data.MVCostoSalida ?? 0,
      MVDescuento: data.MVDescuento || 0,
      MVImpuesto: data.MVImpuesto || 0,
      MVOrgSecuencia: siguienteOrgSecuencia,
      MVSecuencial: siguienteSecuencial,
      MVEsCostoTemporalCero: data.MVEsCostoTemporalCero || false,
      usuario,
    },
  });

  // 5. Actualizar toda la jerarquía de kardex (solo si afecta inventario)
  if (tipoMovimiento.TAfecta) {
    // 5.1 Actualizar KardexDet (por fecha)
    await actualizarKardexDet(
      tx,
      kardexDet.KDId,
      tipoMovimiento.TTipo,
      data.MVCantidad,
      data.MVCostoPrecio ?? 0,
    );

    // 5.2 Actualizar KardexLote (con fecha de última entrada)
    await actualizarKardexLote({
      tx,
      kardexLoteId: kardexLote.KLId,
      tipoMovimiento: tipoMovimiento.TTipo,
      cantidad: data.MVCantidad,
      costo: data.MVCostoPrecio ?? 0,
      costoPromedio: kardex.KCostoPromedio,
      fechaMovimiento: data.MVFecha, // Actualizar fecha de última entrada
    });

    // 5.3 Actualizar Kardex padre (totales) - Es entrada que afecta inventario
    // IMPORTANTE: NO recalcular costo promedio si es costo temporal cero
    const debeRecalcularCosto =
      calcularCostoPromedio && !data.MVEsCostoTemporalCero;
    await actualizarKardexPadre(
      tx,
      kardex.KId,
      debeRecalcularCosto,
      data.MVCostoPrecio ?? 0,
    );
  }

  return nuevoMovimiento;
}

async function procesarSalida(
  tx: Prisma.TransactionClient,
  kardex: any,
  data: CrearMovimientoDto,
  tipoMovimiento: any,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  usuario: string,
  calcularCostoPromedio: boolean,
): Promise<any[]> {
  // 1. Decidir entre salida automática (FIFO) o manual
  if (tipoMovimiento.TAfecta) {
    let movimientosCreados: any[];

    if (
      data.modoSalida === "manual" &&
      data.lotesManual &&
      data.lotesManual.length > 0
    ) {
      // SALIDA MANUAL: Usar los lotes especificados por el usuario
      // La validación de existencias se hace por lote individual en procesarSalidaManual
      movimientosCreados = await procesarSalidaManual(
        tx,
        kardex.KId,
        data.lotesManual,
        data.MVNroDocumento,
        data.MVTipoMovimientoId,
        data.MVFecha,
        data.MVCostoPrecio || 0,
        data.MVCostoSalida || 0,
        data.MVDescuento || 0,
        data.MVImpuesto || 0,
        data.MVPedido,
        organizacionId,
        invcaruniId,
        almacenId,
        ciudadId,
        data.MVProveedorId || null,
        data.MVClienteId || null,
        usuario,
      );
    } else {
      // SALIDA AUTOMÁTICA: Usar lógica FIFO
      // Validar inventario total suficiente en Kardex padre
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
        data.MVCantidad,
        data.MVNroDocumento,
        data.MVTipoMovimientoId,
        data.MVFecha,
        data.MVCostoPrecio || 0,
        data.MVCostoSalida || 0,
        data.MVDescuento || 0,
        data.MVImpuesto || 0,
        data.MVPedido,
        organizacionId,
        invcaruniId,
        almacenId,
        ciudadId,
        data.MVProveedorId || null,
        data.MVClienteId || null,
        usuario,
      );
    }

    // 3. Actualizar Kardex padre (totales) después de todos los movimientos - Es salida, no actualizar costo promedio
    await actualizarKardexPadre(tx, kardex.KId, calcularCostoPromedio);

    return movimientosCreados;
  }

  // Si no afecta inventario, crear un movimiento simple (similar a entrada pero sin actualizar inventario)
  return [
    await crearMovimientoSinAfectarInventario(
      tx,
      kardex,
      data,
      tipoMovimiento,
      organizacionId,
      invcaruniId,
      almacenId,
      ciudadId,
      usuario,
    ),
  ];
}

async function crearMovimientoSinAfectarInventario(
  tx: Prisma.TransactionClient,
  kardex: any,
  data: CrearMovimientoDto,
  tipoMovimiento: any,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  usuario: string,
): Promise<any> {
  // Validar que el lote esté presente para movimientos que no afectan inventario
  if (!data.MVLote) {
    throw new Error("Lot number is required for this type of movement");
  }

  // Para movimientos que no afectan inventario, crear con el lote y documento del usuario
  // TODO: Arreglar, traer lot y nro document de frontend selector de lotes en vez de nro documento del movimiento
  const kardexLote = await obtenerOCrearKardexLote(
    tx,
    kardex.KId,
    data.MVLote,
    data.MVNroDocumento.toString(),
    ciudadId,
    organizacionId,
    invcaruniId,
    almacenId,
    usuario,
  );

  let kardexDet = await obtenerOCrearKardexDet(
    tx,
    kardexLote.KLId,
    organizacionId,
    invcaruniId,
    almacenId,
    ciudadId,
    data.MVLote,
    data.MVFecha,
    usuario,
  );

  const siguienteOrgSecuencia = await obtenerSiguienteOrgSecuencia(
    tx,
    organizacionId,
  );
  const siguienteSecuencial = await obtenerSiguienteSecuencial(
    tx,
    organizacionId,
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
      MVOrganizacionId: organizacionId,
      MVFecha: data.MVFecha,
      MVPedido: data.MVPedido,
      MVNroDocumento: data.MVNroDocumento,
      MVCantidad: data.MVCantidad,
      MVCostoPrecio: data.MVCostoPrecio ?? 0,
      MVCostoSalida: data.MVCostoSalida ?? 0,
      MVDescuento: data.MVDescuento || 0,
      MVImpuesto: data.MVImpuesto || 0,
      MVOrgSecuencia: siguienteOrgSecuencia,
      MVCiudadId: ciudadId,
      MVSecuencial: siguienteSecuencial,
      MVEsCostoTemporalCero: data.MVEsCostoTemporalCero || false,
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
    orderBy: {
      KLFechaUltimaEntrada: "asc", // FIFO: más antiguo primero
    },
  });

  return lotesConInventario;
}

/**
 * Obtiene la distribución de lotes para una salida usando FIFO
 * SIN crear movimientos de inventario. Solo retorna la propuesta de distribución.
 * @param tx - Cliente de transacción
 * @param organizacionId - ID de la organización
 * @param invcaruniId - ID del producto
 * @param almacenId - ID del almacén
 * @param cantidadSolicitada - Cantidad total a distribuir
 * @param skipLotes - Array de lotes que se deben omitir en la distribución
 * @returns Array de objetos con { lote: number, cantidad: number } indicando cómo se distribuiría la cantidad
 */
export async function obtenerLotesParaSalida(
  tx: Prisma.TransactionClient,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  cantidadSolicitada: number,
  skipLotes?: Array<{ lote: number; nroDocumento: string }>,
): Promise<Array<{ lote: number; nroDocumento: string; cantidad: number }>> {
  // 1. Obtener o crear kardex padre
  let kardex = await tx.kardex.findFirst({
    where: {
      KOrganizacionId: organizacionId,
      KInvcaruniId: invcaruniId,
      KAlmacenId: almacenId,
    },
  });

  if (!kardex) {
    throw new Error("Kardex record not found for this product");
  }

  // 2. Validar existencia total suficiente
  const existenciaTotal = Number(kardex.KExistenciaFin);
  if (existenciaTotal <= 0) {
    throw new Error("Cannot make outputs with zero stock");
  }

  if (cantidadSolicitada > existenciaTotal) {
    throw new Error(
      `Insufficient stock. Available: ${existenciaTotal}, Requested: ${cantidadSolicitada}`,
    );
  }

  // 3. Buscar lotes con inventario disponible (ordenados FIFO)
  let lotesDisponibles = await buscarLotesConInventario(tx, kardex.KId);

  if (skipLotes && skipLotes.length > 0) {
    lotesDisponibles = lotesDisponibles.filter(
      (lote) =>
        !skipLotes.some(
          (skip) =>
            skip.lote === lote.KLLote &&
            skip.nroDocumento === lote.KLNroDocumento,
        ),
    );
  }

  if (lotesDisponibles.length === 0) {
    throw new Error("No lots with available inventory");
  }

  // 4. Distribuir cantidad entre lotes en orden FIFO
  const distribucion: Array<{
    lote: number;
    nroDocumento: string;
    cantidad: number;
  }> = [];
  let cantidadRestante = cantidadSolicitada;

  for (const lote of lotesDisponibles) {
    if (cantidadRestante <= 0) break;

    const existenciaLote = Number(lote.KLExistenciaFin);
    const cantidadADescontar = Math.min(cantidadRestante, existenciaLote);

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

async function procesarSalidaManual(
  tx: Prisma.TransactionClient,
  kardexId: number,
  lotesManual: Array<{ lote: number; nroDocumento: string; cantidad: number }>,
  nroDocumento: string,
  tipoMovimientoId: number,
  fecha: Date,
  costoPrecio: number,
  costoSalida: number,
  descuento: number,
  impuesto: number,
  pedido: number,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  proveedorId: number | null,
  clienteId: number | null,
  usuario: string,
): Promise<any[]> {
  const movimientosCreados = [];

  // Procesar cada lote especificado por el usuario
  for (const loteEspecificado of lotesManual) {
    // 1. Buscar KardexLote por composite key (lote + documento)
    const kardexLote = await tx.kardexLote.findFirst({
      where: {
        KLKardexId: kardexId,
        KLLote: loteEspecificado.lote,
        KLNroDocumento: loteEspecificado.nroDocumento,
        KLExistenciaFin: {
          gt: 0, // Verificar que tenga inventario
        },
      },
    });

    if (!kardexLote) {
      throw new Error(
        `Lot ${loteEspecificado.lote} (Doc: ${loteEspecificado.nroDocumento}) not found or has no available inventory`,
      );
    }

    // 2. Validar que el lote tenga suficiente existencia
    const existenciaLote = Number(kardexLote.KLExistenciaFin);
    if (loteEspecificado.cantidad > existenciaLote) {
      throw new Error(
        `Lot ${loteEspecificado.lote} (Doc: ${loteEspecificado.nroDocumento}) only has ${existenciaLote} units available. Requested: ${loteEspecificado.cantidad}`,
      );
    }

    // 3. Crear movimiento para este KardexLote específico
    const movimiento = await crearMovimientoPorLote(
      tx,
      kardexLote,
      loteEspecificado.cantidad,
      nroDocumento,
      tipoMovimientoId,
      fecha,
      costoPrecio,
      costoSalida,
      descuento,
      impuesto,
      pedido,
      organizacionId,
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
  cantidadSolicitada: number,
  nroDocumento: string,
  tipoMovimientoId: number,
  fecha: Date,
  costoPrecio: number,
  costoSalida: number,
  descuento: number,
  impuesto: number,
  pedido: number,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  proveedorId: number | null,
  clienteId: number | null,
  usuario: string,
): Promise<any[]> {
  // 1. Buscar lotes con inventario disponible (ordenados FIFO)
  const lotesDisponibles = await buscarLotesConInventario(tx, kardexId);

  if (lotesDisponibles.length === 0) {
    throw new Error("No lots with available inventory");
  }

  const movimientosCreados = [];
  let cantidadRestante = cantidadSolicitada;

  // 2. Procesar cada lote en orden FIFO hasta completar la cantidad solicitada
  for (const lote of lotesDisponibles) {
    if (cantidadRestante <= 0) break;

    const existenciaLote = Number(lote.KLExistenciaFin);
    const cantidadADescontar = Math.min(cantidadRestante, existenciaLote);

    // 3. Crear movimiento para este lote específico
    const movimiento = await crearMovimientoPorLote(
      tx,
      lote,
      cantidadADescontar,
      nroDocumento,
      tipoMovimientoId,
      fecha,
      costoPrecio,
      costoSalida,
      descuento,
      impuesto,
      pedido,
      organizacionId,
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

  // 4. Verificar que se pudo completar toda la cantidad solicitada
  if (cantidadRestante > 0) {
    throw new Error(`Insufficient inventory. Shortage: ${cantidadRestante}`);
  }

  return movimientosCreados;
}

// ===============================================
// FUNCIONES PARA ACTUALIZACIÓN DE COSTO CERO
// ===============================================

async function validarActualizacionSecuencial(
  tx: Prisma.TransactionClient,
  movimientoId: number,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  fechaMovimiento: Date,
): Promise<void> {
  // Buscar todas las entradas con costo temporal cero anteriores a este movimiento
  // en el mismo producto/almacén
  const entradasAnterioresPendientes = await tx.movkar.findMany({
    where: {
      MVOrganizacionId: organizacionId,
      MVInvcaruniId: invcaruniId,
      MVAlmacenId: almacenId,
      MVEsCostoTemporalCero: true,
      MVFecha: {
        lt: fechaMovimiento, // Anteriores a la fecha del movimiento
      },
      MVId: {
        not: movimientoId, // Excluir el movimiento actual
      },
      tmovkar: {
        TTipo: 1, // Solo entradas
      },
    },
    orderBy: {
      MVFecha: "asc",
    },
    select: {
      MVId: true,
      MVFecha: true,
      MVSecuencial: true,
    },
  });

  if (entradasAnterioresPendientes.length > 0) {
    const primeraEntradaPendiente = entradasAnterioresPendientes[0];
    const fechaFormateada =
      primeraEntradaPendiente.MVFecha.toLocaleDateString("en-US");
    throw new Error(
      `You must update the entry from ${fechaFormateada} (sequential #${primeraEntradaPendiente.MVSecuencial}) before updating this one`,
    );
  }
}

// export const actualizarCostoEntradaCero = async (
//   movimientoId: number,
//   nuevoCosto: number,
//   organizacionId: string,
//   usuario: string
// ) => {
//   console.log("============================================");
//   console.log("🔧 DEBUG: Iniciando actualización de costo temporal cero");
//   console.log("============================================");
//   console.log("📝 Parámetros recibidos:", {
//     movimientoId,
//     nuevoCosto,
//     organizacionId,
//     usuario,
//   });

//   return prisma.$transaction(async (tx) => {
//     // ========================================
//     // PASO 1: VALIDACIONES INICIALES
//     // ========================================

//     // 1.1 Buscar el movimiento y validar que existe
//     const movimiento = await tx.movkar.findFirst({
//       where: {
//         MVId: movimientoId,
//         MVOrganizacionId: organizacionId,
//       },
//       include: {
//         tmovkar: true,
//         kardexDet: {
//           include: {
//             kardexLote: {
//               include: {
//                 kardex: true,
//               },
//             },
//           },
//         },
//       },
//     });

//     if (!movimiento) {
//       throw new Error("Movimiento no encontrado");
//     }

//     console.log("✅ Movimiento encontrado:", {
//       MVId: movimiento.MVId,
//       MVSecuencial: movimiento.MVOrgSecuencia,
//       MVCantidad: movimiento.MVCantidad,
//       MVCostoPrecio: movimiento.MVCostoPrecio,
//       MVEsCostoTemporalCero: movimiento.MVEsCostoTemporalCero,
//       MVFecha: movimiento.MVFecha,
//       MVInvcaruniId: movimiento.MVInvcaruniId,
//       MVAlmacenId: movimiento.MVAlmacenId,
//     });

//     // 1.2 Validar que es una entrada (tipo 1)
//     if (movimiento.tmovkar.TTipo !== 1) {
//       throw new Error("Solo se pueden actualizar entradas");
//     }

//     // 1.3 Validar que MVEsCostoTemporalCero = true
//     if (!movimiento.MVEsCostoTemporalCero) {
//       throw new Error(
//         "Este movimiento no es una entrada con costo temporal cero"
//       );
//     }

//     // 1.4 Validar que MVCostoPrecio = 0 actualmente
//     if (Number(movimiento.MVCostoPrecio) !== 0) {
//       throw new Error("Este movimiento ya tiene un costo asignado");
//     }

//     // 1.5 Validar que se actualice de más antiguo a más reciente
//     await validarActualizacionSecuencial(
//       tx,
//       movimientoId,
//       organizacionId,
//       movimiento.MVInvcaruniId,
//       movimiento.MVAlmacenId,
//       movimiento.MVFecha
//     );

//     console.log("✅ Todas las validaciones pasaron correctamente");

//     // 1.6 Validar que el inventario no tenga existencias negativas
//     const kardexLoteOriginal = await tx.kardexLote.findFirst({
//       where: {
//         kardex: {
//           KOrganizacionId: organizacionId,
//           KInvcaruniId: movimiento.MVInvcaruniId,
//           KAlmacenId: movimiento.MVAlmacenId,
//         },
//         KLLote: movimiento.MVLote,
//       },
//     });

//     if (kardexLoteOriginal && Number(kardexLoteOriginal.KLExistenciaFin) < 0) {
//       throw new Error(
//         `No se puede actualizar el costo porque el lote ${movimiento.MVLote} tiene existencias negativas (${kardexLoteOriginal.KLExistenciaFin}). ` +
//           `El inventario está inconsistente. Por favor, contacte al administrador.`
//       );
//     }

//     // ========================================
//     // PASO 2: ACTUALIZAR EL MOVIMIENTO ORIGINAL
//     // ========================================

//     console.log("📝 PASO 2: Actualizando movimiento original");
//     await tx.movkar.update({
//       where: { MVId: movimientoId },
//       data: {
//         MVCostoPrecio: nuevoCosto,
//         MVEsCostoTemporalCero: false, // Ya no es temporal
//       },
//     });
//     console.log("✅ Movimiento actualizado con nuevo costo:", nuevoCosto);

//     // ========================================
//     // PASO 3: ACTUALIZAR KARDEX DETALLADO
//     // ========================================

//     console.log("📝 PASO 3: Actualizando KardexDet");
//     const kardexDet = movimiento.kardexDet;
//     const cantidad = Number(movimiento.MVCantidad);
//     const existenciaActualDet = Number(kardexDet.KDExistenciaFin);

//     // Recalcular valores del kardex detallado
//     const entradasActualesDet = Number(kardexDet.KDEntradas);
//     const valorEntradasAnteriorDet = Number(kardexDet.KDValorEntradas);
//     const nuevoValorEntradasDet =
//       valorEntradasAnteriorDet + cantidad * nuevoCosto;

//     console.log("KardexDet - Antes:", {
//       KDId: kardexDet.KDId,
//       KDValorEntradas: valorEntradasAnteriorDet,
//       KDCostoPromedio: kardexDet.KDCostoPromedio,
//     });

//     await tx.kardexDet.update({
//       where: { KDId: kardexDet.KDId },
//       data: {
//         KDCostoUltimo: nuevoCosto,
//         KDCostoPromedio: nuevoCosto,
//         KDValorEntradas: nuevoValorEntradasDet,
//       },
//     });

//     console.log("KardexDet - Después:", {
//       KDValorEntradas: nuevoValorEntradasDet,
//       KDCostoPromedio: nuevoCosto,
//     });

//     // ========================================
//     // PASO 4: ACTUALIZAR KARDEX LOTE
//     // ========================================

//     console.log("📝 PASO 4: Actualizando KardexLote");
//     const kardexLote = kardexDet.kardexLote;
//     const existenciaActualLote = Number(kardexLote.KLExistenciaFin);
//     const valorEntradasAnteriorLote = Number(kardexLote.KLValorEntradas);
//     const nuevoValorEntradasLote =
//       valorEntradasAnteriorLote + cantidad * nuevoCosto;

//     console.log("KardexLote - Antes:", {
//       KLId: kardexLote.KLId,
//       KLLote: kardexLote.KLLote,
//       KLExistenciaFin: existenciaActualLote,
//       KLValorEntradas: valorEntradasAnteriorLote,
//       KLCostoPromedio: kardexLote.KLCostoPromedio,
//     });

//     await tx.kardexLote.update({
//       where: { KLId: kardexLote.KLId },
//       data: {
//         KLCostoUltimo: nuevoCosto,
//         KLCostoPromedio: nuevoCosto,
//         KLValorEntradas: nuevoValorEntradasLote,
//         KLValorCostoPromedio: existenciaActualLote * nuevoCosto,
//         KLValorCostoUltimo: existenciaActualLote * nuevoCosto,
//       },
//     });

//     console.log("KardexLote - Después:", {
//       KLValorEntradas: nuevoValorEntradasLote,
//       KLCostoPromedio: nuevoCosto,
//       KLValorCostoPromedio: existenciaActualLote * nuevoCosto,
//     });

//     // ========================================
//     // PASO 5: RECALCULAR COSTO PROMEDIO PONDERADO DEL KARDEX PADRE
//     // ========================================

//     console.log(
//       "📝 PASO 5: Recalculando costo promedio ponderado del Kardex padre"
//     );
//     const kardexPadre = kardexLote.kardex;

//     console.log("Kardex Padre - Antes:", {
//       KId: kardexPadre.KId,
//       KExistenciaFin: kardexPadre.KExistenciaFin,
//       KCostoPromedio: kardexPadre.KCostoPromedio,
//     });

//     const nuevoCostoPromedioPonderado = await calcularCostoPromedioPonderado(
//       tx,
//       organizacionId,
//       movimiento.MVInvcaruniId,
//       movimiento.MVAlmacenId
//     );

//     console.log(
//       "🎯 NUEVO COSTO PROMEDIO PONDERADO CALCULADO:",
//       nuevoCostoPromedioPonderado
//     );

//     const existenciaTotal = Number(kardexPadre.KExistenciaFin);

//     await tx.kardex.update({
//       where: { KId: kardexPadre.KId },
//       data: {
//         KCostoPromedio: nuevoCostoPromedioPonderado,
//         KLValorCostoPromedio: existenciaTotal * nuevoCostoPromedioPonderado,
//         KCostoUltimo: nuevoCosto,
//         KLValorCostoUltimo: existenciaTotal * nuevoCosto,
//       },
//     });

//     console.log("Kardex Padre - Después:", {
//       KCostoPromedio: nuevoCostoPromedioPonderado,
//       KLValorCostoPromedio: existenciaTotal * nuevoCostoPromedioPonderado,
//     });

//     // ========================================
//     // PASO 6: BUSCAR Y ACTUALIZAR TODAS LAS SALIDAS POSTERIORES
//     // ========================================

//     console.log("📝 PASO 6: Buscando salidas posteriores");
//     console.log("Criterios de búsqueda:", {
//       MVOrganizacionId: organizacionId,
//       MVInvcaruniId: movimiento.MVInvcaruniId,
//       MVAlmacenId: movimiento.MVAlmacenId,
//       MVFecha_gte: movimiento.MVFecha,
//       excluirMovimientoId: movimientoId,
//     });

//     // Buscar todas las salidas después de este movimiento en el mismo producto/almacén
//     const salidasPosteriores = await tx.movkar.findMany({
//       where: {
//         MVOrganizacionId: organizacionId,
//         MVInvcaruniId: movimiento.MVInvcaruniId,
//         MVAlmacenId: movimiento.MVAlmacenId,
//         MVFecha: {
//           gte: movimiento.MVFecha,
//         },
//         MVId: {
//           not: movimientoId, // Excluir el movimiento actual
//         },
//         tmovkar: {
//           TTipo: 2, // Solo salidas
//         },
//       },
//       orderBy: {
//         MVFecha: "asc",
//       },
//       include: {
//         kardexDet: {
//           include: {
//             kardexLote: true,
//           },
//         },
//       },
//     });

//     console.log("🔍 Salidas encontradas:", salidasPosteriores.length);
//     console.log(
//       `🔄 Actualizando ${salidasPosteriores.length} salidas posteriores con nuevo costo promedio: ${nuevoCostoPromedioPonderado}`
//     );

//     if (salidasPosteriores.length > 0) {
//       console.log("Salidas a actualizar:");
//       salidasPosteriores.forEach((salida) => {
//         console.log({
//           MVId: salida.MVId,
//           MVSecuencial: salida.MVOrgSecuencia,
//           MVFecha: salida.MVFecha,
//           MVCantidad: salida.MVCantidad,
//           MVCostoPrecioActual: salida.MVCostoPrecio,
//         });
//       });
//     }

//     // Actualizar cada salida posterior
//     for (const salida of salidasPosteriores) {
//       console.log(
//         `\n------- Actualizando salida #${salida.MVOrgSecuencia} -------`
//       );
//       const cantidadSalida = Number(salida.MVCantidad);
//       const costoAnterior = Number(salida.MVCostoPrecio);

//       console.log("Salida - Datos actuales:", {
//         MVId: salida.MVId,
//         MVSecuencial: salida.MVOrgSecuencia,
//         MVCantidad: cantidadSalida,
//         MVCostoPrecioAnterior: costoAnterior,
//         MVCostoPrecioNuevo: nuevoCostoPromedioPonderado,
//       });

//       // 6.1 Actualizar el costo de la salida en movkar
//       await tx.movkar.update({
//         where: { MVId: salida.MVId },
//         data: {
//           MVCostoPrecio: nuevoCostoPromedioPonderado,
//         },
//       });
//       console.log("✅ Movimiento actualizado");

//       // 6.2 Recalcular valores en KardexDet
//       // IMPORTANTE: KardexDet acumula TODAS las salidas del mismo lote/fecha
//       // Por eso usamos ajuste incremental en lugar de recalcular desde cero
//       // Ver: doc/actualizacion-costo-temporal-kardexdet.md
//       const kardexDetSalida = salida.kardexDet;
//       const valorSalidasAnterior = Number(kardexDetSalida.KDValorSalidas);
//       const diferenciaCosto = nuevoCostoPromedioPonderado - costoAnterior;
//       const ajusteValorSalidas = cantidadSalida * diferenciaCosto;
//       const nuevoValorSalidas = valorSalidasAnterior + ajusteValorSalidas;

//       console.log("KardexDet - Cálculos:", {
//         valorSalidasAnterior,
//         diferenciaCosto,
//         ajusteValorSalidas,
//         nuevoValorSalidas,
//       });

//       await tx.kardexDet.update({
//         where: { KDId: kardexDetSalida.KDId },
//         data: {
//           KDValorSalidas: nuevoValorSalidas,
//           KDCostoPromedio: nuevoCostoPromedioPonderado,
//         },
//       });
//       console.log("✅ KardexDet actualizado");

//       // 6.3 Recalcular valores en KardexLote
//       const kardexLoteSalida = kardexDetSalida.kardexLote;
//       const valorSalidasLoteAnterior = Number(kardexLoteSalida.KLValorSalidas);
//       const nuevoValorSalidasLote =
//         valorSalidasLoteAnterior + ajusteValorSalidas;
//       const existenciaLote = Number(kardexLoteSalida.KLExistenciaFin);

//       console.log("KardexLote - Cálculos:", {
//         valorSalidasLoteAnterior,
//         ajusteValorSalidas,
//         nuevoValorSalidasLote,
//         existenciaLote,
//       });

//       await tx.kardexLote.update({
//         where: { KLId: kardexLoteSalida.KLId },
//         data: {
//           KLValorSalidas: nuevoValorSalidasLote,
//           KLCostoPromedio: nuevoCostoPromedioPonderado,
//           KLValorCostoPromedio: existenciaLote * nuevoCostoPromedioPonderado,
//         },
//       });
//       console.log("✅ KardexLote actualizado");
//     }

//     console.log("\n============================================");
//     console.log("🎉 ACTUALIZACIÓN COMPLETADA EXITOSAMENTE");
//     console.log("============================================");
//     console.log("Resumen:");
//     console.log(
//       `  - Movimiento #${movimiento.MVSecuencial} actualizado a costo: ${nuevoCosto}`
//     );
//     console.log(
//       `  - Nuevo costo promedio ponderado: ${nuevoCostoPromedioPonderado}`
//     );
//     console.log(
//       `  - Salidas posteriores actualizadas: ${salidasPosteriores.length}`
//     );
//     console.log("============================================\n");

//     return {
//       movimientoActualizado: movimiento.MVSecuencial,
//       nuevoCosto,
//       nuevoCostoPromedioPonderado,
//       salidasActualizadas: salidasPosteriores.length,
//     };
//   });
// };

async function crearMovimientoPorLote(
  tx: Prisma.TransactionClient,
  kardexLote: any,
  cantidad: number,
  nroDocumento: string,
  tipoMovimientoId: number,
  fecha: Date,
  costoPrecio: number,
  costoSalida: number,
  descuento: number,
  impuesto: number,
  pedido: number,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  proveedorId: number | null,
  clienteId: number | null,
  usuario: string,
): Promise<any> {
  // 1. Obtener o crear KardexDet para este lote específico
  let kardexDet = await obtenerOCrearKardexDet(
    tx,
    kardexLote.KLId,
    organizacionId,
    invcaruniId,
    almacenId,
    ciudadId,
    kardexLote.KLLote,
    fecha,
    usuario,
  );

  // 2. Generar secuencias para el movimiento
  const siguienteOrgSecuencia = await obtenerSiguienteOrgSecuencia(
    tx,
    organizacionId,
  );
  const siguienteSecuencial = await obtenerSiguienteSecuencial(
    tx,
    organizacionId,
  );

  // 3. Crear el movimiento con el lote específico del kardexLote
  const nuevoMovimiento = await tx.movkar.create({
    data: {
      MVKardexDetId: kardexDet.KDId,
      MVTipoMovimientoId: tipoMovimientoId,
      MVLote: kardexLote.KLLote, // Usar el lote específico del KardexLote
      MVLoteNroDocumento: kardexLote.KLNroDocumento,
      MVProveedorId: proveedorId,
      MVClienteId: clienteId,
      MVAlmacenId: almacenId,
      MVInvcaruniId: invcaruniId,
      MVOrganizacionId: organizacionId,
      MVFecha: fecha,
      MVPedido: pedido,
      MVNroDocumento: nroDocumento, // Usar el nroDocumento original del usuario
      MVCantidad: cantidad,
      MVCostoPrecio: costoPrecio, // costoPrecio parameter contains sale price
      MVCostoSalida: costoSalida, // costoSalida parameter contains inventory cost
      MVDescuento: descuento,
      MVImpuesto: impuesto,
      MVOrgSecuencia: siguienteOrgSecuencia,
      MVCiudadId: ciudadId,
      MVSecuencial: siguienteSecuencial,
      usuario,
    },
  });

  // 4. Actualizar KardexDet para este lote
  await actualizarKardexDet(
    tx,
    kardexDet.KDId,
    2, // Salida
    cantidad,
    costoSalida, // costoSalida parameter contains inventory cost
  );

  // 5. Actualizar KardexLote específico (usando costo promedio del kardex padre)
  const kardexPadre = await tx.kardex.findUnique({
    where: { KId: kardexLote.KLKardexId },
  });

  await actualizarKardexLote({
    tx,
    kardexLoteId: kardexLote.KLId,
    tipoMovimiento: 2, // Salida
    cantidad: cantidad,
    costoPromedio: Number(kardexPadre?.KCostoPromedio || 0),
  });

  return nuevoMovimiento;
}

export async function actualizarCostoEntradaCero(
  organizacionId: string,
  movimientoId: number,
  nuevoCosto: number,
) {
  return prisma.$transaction(async (tx) => {
    // ========================================
    // PASO 1: VALIDACIONES
    // ========================================

    const movimiento = await tx.movkar.findUnique({
      where: { MVId: movimientoId },
      include: {
        tmovkar: true,
        kardexDet: {
          include: {
            kardexLote: {
              include: { kardex: true },
            },
          },
        },
      },
    });

    if (!movimiento) {
      throw new Error("Movement not found");
    }

    if (movimiento.tmovkar.TTipo !== 1) {
      throw new Error("Only entries can be updated");
    }

    if (!movimiento.MVEsCostoTemporalCero) {
      throw new Error("This movement is not a temporary zero cost");
    }

    if (Number(movimiento.MVCostoSalida) !== 0) {
      throw new Error("The movement must have cost 0");
    }

    // Validar orden cronológico (función existente)
    await validarActualizacionSecuencial(
      tx,
      movimientoId,
      organizacionId,
      movimiento.MVInvcaruniId,
      movimiento.MVAlmacenId,
      movimiento.MVFecha,
    );

    // ========================================
    // PASO 2: OBTENER ESTADO ACTUAL DEL KARDEX PADRE
    // ========================================

    const kardexPadre = movimiento.kardexDet.kardexLote.kardex;

    const valorEntradasActual = Number(kardexPadre.KValorEntradas);
    const valorSalidasActual = Number(kardexPadre.KValorSalidas);
    const existenciaActual = Number(kardexPadre.KExistenciaFin);

    // ========================================
    // PASO 3: BUSCAR SALIDAS POSTERIORES
    // ========================================

    const salidasPosteriores = await tx.movkar.findMany({
      where: {
        MVOrganizacionId: organizacionId,
        MVInvcaruniId: movimiento.MVInvcaruniId,
        MVAlmacenId: movimiento.MVAlmacenId,
        MVFecha: {
          gte: movimiento.MVFecha,
        },
        MVId: {
          not: movimientoId,
        },
        tmovkar: {
          TTipo: 2, // Solo salidas
        },
      },
      include: {
        kardexDet: {
          include: {
            kardexLote: true,
          },
        },
      },
      orderBy: {
        MVFecha: "asc",
      },
    });

    // ========================================
    // PASO 4: CALCULAR VALORES Y CANTIDADES DE SALIDAS POSTERIORES
    // ========================================

    let valorSalidasPosteriores = 0;
    let cantidadSalidasPosteriores = 0;

    for (const salida of salidasPosteriores) {
      const cantidad = Number(salida.MVCantidad);
      const costo = Number(salida.MVCostoSalida);
      const valorSalida = cantidad * costo;

      valorSalidasPosteriores += valorSalida;
      cantidadSalidasPosteriores += cantidad;
    }

    // ========================================
    // PASO 5: CALCULAR ESTADO "JUSTO DESPUÉS DE LA ENTRADA"
    // ========================================

    // Restar salidas posteriores del kardex padre actual
    const valorSalidasHastaEntrada =
      valorSalidasActual - valorSalidasPosteriores;
    const existenciasConEntrada = existenciaActual + cantidadSalidasPosteriores;

    // Añadir el valor de la entrada actualizada
    const cantidadEntrada = Number(movimiento.MVCantidad);
    const valorEntradasConNuevoCosto =
      valorEntradasActual + cantidadEntrada * nuevoCosto;

    // ========================================
    // PASO 6: CALCULAR NUEVO COSTO PROMEDIO PONDERADO
    // ========================================

    const nuevoCostoPromedioPonderado =
      (valorEntradasConNuevoCosto - valorSalidasHastaEntrada) /
      existenciasConEntrada;

    // ========================================
    // PASO 7: ACTUALIZAR EL MOVIMIENTO DE ENTRADA
    // ========================================

    await tx.movkar.update({
      where: { MVId: movimientoId },
      data: {
        MVCostoPrecio: nuevoCosto,
        MVEsCostoTemporalCero: false,
      },
    });

    // ========================================
    // PASO 8: ACTUALIZAR KARDEX DETALLADO
    // ========================================

    const kardexDet = movimiento.kardexDet;
    const nuevoValorEntradasDet =
      Number(kardexDet.KDValorEntradas) + cantidadEntrada * nuevoCosto;

    await tx.kardexDet.update({
      where: { KDId: kardexDet.KDId },
      data: {
        KDCostoUltimo: nuevoCosto,
        KDCostoPromedio: nuevoCosto,
        KDValorEntradas: nuevoValorEntradasDet,
      },
    });

    // ========================================
    // PASO 9: ACTUALIZAR KARDEX LOTE
    // ========================================

    const kardexLote = kardexDet.kardexLote;
    const existenciaLote = Number(kardexLote.KLExistenciaFin);
    const nuevoValorEntradasLote =
      Number(kardexLote.KLValorEntradas) + cantidadEntrada * nuevoCosto;

    await tx.kardexLote.update({
      where: { KLId: kardexLote.KLId },
      data: {
        KLCostoUltimo: nuevoCosto,
        KLCostoPromedio: nuevoCosto,
        KLValorEntradas: nuevoValorEntradasLote,
        KLValorCostoPromedio: existenciaLote * nuevoCosto,
        KLValorCostoUltimo: existenciaLote * nuevoCosto,
      },
    });

    // ========================================
    // PASO 10: ACTUALIZAR SALIDAS POSTERIORES
    // ========================================

    let ajusteTotalValorSalidas = 0;

    for (const salida of salidasPosteriores) {
      const cantidadSalida = Number(salida.MVCantidad);
      const costoAnterior = Number(salida.MVCostoSalida);
      const diferenciaCosto = nuevoCostoPromedioPonderado - costoAnterior;
      const ajusteValorSalida = cantidadSalida * diferenciaCosto;

      ajusteTotalValorSalidas += ajusteValorSalida;

      // 10.1 Actualizar movimiento
      await tx.movkar.update({
        where: { MVId: salida.MVId },
        data: {
          MVCostoSalida: nuevoCostoPromedioPonderado,
        },
      });

      // 10.2 Actualizar KardexDet
      const kardexDetSalida = salida.kardexDet;
      const nuevoValorSalidasDet =
        Number(kardexDetSalida.KDValorSalidas) + ajusteValorSalida;

      await tx.kardexDet.update({
        where: { KDId: kardexDetSalida.KDId },
        data: {
          KDValorSalidas: nuevoValorSalidasDet,
          KDCostoPromedio: nuevoCostoPromedioPonderado,
        },
      });

      // 10.3 Actualizar KardexLote
      const kardexLoteSalida = kardexDetSalida.kardexLote;
      const nuevoValorSalidasLote =
        Number(kardexLoteSalida.KLValorSalidas) + ajusteValorSalida;
      const existenciaLoteSalida = Number(kardexLoteSalida.KLExistenciaFin);

      await tx.kardexLote.update({
        where: { KLId: kardexLoteSalida.KLId },
        data: {
          KLValorSalidas: nuevoValorSalidasLote,
          KLCostoPromedio: nuevoCostoPromedioPonderado,
          KLValorCostoPromedio:
            existenciaLoteSalida * nuevoCostoPromedioPonderado,
        },
      });
    }

    // ========================================
    // PASO 11: ACTUALIZAR KARDEX PADRE CON VALORES FINALES
    // ========================================

    const valorEntradasFinal = valorEntradasConNuevoCosto;
    const valorSalidasFinal = valorSalidasActual + ajusteTotalValorSalidas;
    const existenciaFinal = existenciaActual;
    const costoPromedioFinal =
      (valorEntradasFinal - valorSalidasFinal) / existenciaFinal;

    await tx.kardex.update({
      where: { KId: kardexPadre.KId },
      data: {
        KValorEntradas: valorEntradasFinal,
        KValorSalidas: valorSalidasFinal,
        KCostoPromedio: costoPromedioFinal,
        KLValorCostoPromedio: existenciaFinal * costoPromedioFinal,
        KCostoUltimo: nuevoCosto,
        KLValorCostoUltimo: existenciaFinal * nuevoCosto,
      },
    });

    // ⬇️ AGREGAR ESTE RETURN
    return {
      movimientoActualizado: movimiento.MVOrgSecuencia,
      nuevoCosto,
      nuevoCostoPromedioPonderado: costoPromedioFinal,
      salidasActualizadas: salidasPosteriores.length,
    };
  });
}
