import { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../server";
import {
  BuscarMovimientosOptions,
  MovimientoKardexDto,
  ValidarExistenciasDto,
} from "./movkar.validator";

// ===============================================
// SERVICIOS DE CONSULTA
// ===============================================

// Función para obtener costo promedio (para uso del frontend)
export const obtenerCostoPromedio = async (
  organizacionId: string,
  invcaruniId: number,
  almacenId: number
) => {
  const kardex = await prisma.kardex.findFirst({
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
  options: BuscarMovimientosOptions & { organizacionId: string }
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
    where.MVNroDocumento = nroDocumento;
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
            CKReferencia: true,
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
        // TODO: solucionar error

        // cltemae: {
        //   select: {
        //     CNombreCliente: true,
        //     CNitCedula: true,
        //   },
        // },
      },
    }),
    prisma.movkar.count({ where }),
  ]);

  return { movimientos: items, total };
};

export const obtenerMovimientoPorId = async (
  id: number,
  organizacionId: string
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
  organizacionId: string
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
          CKReferencia: true,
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
  organizacionId: string
) => {
  const tipoMovimiento = await prisma.tmovkar.findFirst({
    where: {
      TId: tipoMovimientoId,
      TOrganizacionId: organizacionId,
    },
  });

  if (!tipoMovimiento) {
    throw new Error("Transacción no registrada");
  }

  return tipoMovimiento;
};

export const validarExistencias = async (
  data: ValidarExistenciasDto & {
    organizacionId: string;
    invcaruniId: number;
    almacenId: number;
  }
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
    throw new Error("No se encontró registro en kardex - verifique");
  }

  const existenciaTotal = Number(kardex.KExistenciaFin);

  // Validaciones como en COBOL líneas 545-565 pero usando inventario total
  if (existenciaTotal <= 0) {
    throw new Error("No puede hacer salidas con existencias en cero");
  }

  if (data.cantidad > existenciaTotal) {
    throw new Error("No hay existencias suficientes en inventario total");
  }

  return { valido: true, existenciaActual: existenciaTotal };
};

export const validarMesCerrado = async (
  fecha: Date,
  organizacionId: string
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
  organizacionId: string
) => {
  // Validación según TRequiere y TTipo (líneas 615-629 del COBOL)
  if (tipoMovimiento.TTipo === 1) {
    // Es entrada, requiere proveedor
    if (!proveedorId) {
      throw new Error("Requiere proveedor para este tipo de movimiento");
    }

    const proveedor = await prisma.mproved.findFirst({
      where: {
        MPId: proveedorId,
        MPOrganizacionId: organizacionId,
      },
    });

    if (!proveedor) {
      throw new Error("Proveedor no registrado");
    }
  } else {
    // Es salida, requiere cliente
    if (!clienteId) {
      throw new Error("Requiere cliente para este tipo de movimiento");
    }

    const cliente = await prisma.cltemae.findFirst({
      where: {
        CId: clienteId,
        COrganizacionId: organizacionId,
      },
    });

    if (!cliente) {
      throw new Error("Cliente no registrado");
    }
  }
};

// ===============================================
// OPERACIONES PRINCIPALES
// ===============================================

export const crearMovimiento = async (
  data: MovimientoKardexDto & {
    invcaruniId: number;
    almacenId: number;
    organizacionId: string;
    ciudadId: number; // Necesario para el lote
  },
  usuario: string
) => {
  return prisma.$transaction(async (tx) => {
    const { organizacionId, invcaruniId, almacenId, ciudadId } = data;

    // 1. Validar tipo de movimiento (líneas 348-356 del COBOL)
    const tipoMovimiento = await validarTipoMovimiento(
      data.MVTipoMovimientoId,
      organizacionId
    );

    const calcularCostoPromedio = tipoMovimiento.TRecalcular;
    console.log("calcularCostoPromedio", calcularCostoPromedio);

    // 2. Validar mes cerrado (líneas 314-318 del COBOL)
    await validarMesCerrado(data.MVFecha, organizacionId);

    // 3. Obtener o crear kardex padre (producto-almacén)
    const kardex = await obtenerOCrearKardex(
      tx,
      organizacionId,
      invcaruniId,
      almacenId,
      usuario
    );

    // 4. Validar proveedor/cliente según tipo
    await validarProveedorCliente(
      tipoMovimiento,
      data.MVProveedorId || null,
      data.MVClienteId || null,
      organizacionId
    );

    // 5. NUEVA LÓGICA: Separar flujo por tipo de movimiento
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
        calcularCostoPromedio
      );
    } else {
      // ============ SALIDA ============
      // Para salidas, usar el costo promedio del kardex padre si no se proporciona costo
      const costoPromedio = await obtenerCostoPromedioKardex(
        tx,
        organizacionId,
        invcaruniId,
        almacenId
      );

      // Pre-llenar el costo con el costo promedio del kardex
      const dataConCosto = {
        ...data,
        MVCostoPrecio: costoPromedio,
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
        calcularCostoPromedio
      );
    }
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
  almacenId: number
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
  usuario: string
) {
  // Buscar kardex padre existente
  let kardex = await tx.kardex.findFirst({
    where: {
      KOrganizacionId: organizacionId,
      KInvcaruniId: invcaruniId,
      KAlmacenId: almacenId,
    },
  });

  if (!kardex) {
    // Crear kardex padre si no existe (líneas 887-894 del COBOL)
    const siguienteSecuencia = await obtenerSiguienteSecuenciaKardex(
      tx,
      organizacionId
    );

    kardex = await tx.kardex.create({
      data: {
        KOrganizacionId: organizacionId,
        KInvcaruniId: invcaruniId,
        KAlmacenId: almacenId,
        KNroTarjeta: "000001", // Valor por defecto
        KUltimoDetalle: "INICIAL",
        KOrgSecuencia: siguienteSecuencia,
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
  ciudadId: number,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  usuario: string
) {
  // Buscar kardex lote existente
  let kardexLote = await tx.kardexLote.findFirst({
    where: {
      KLKardexId: kardexId,
      KLLote: lote,
      KLCiudadId: ciudadId,
      KLOrganizacionId: organizacionId,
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
        // TODO: revisar si se debe setear el valor por defecto
        KLFechaUltimaEntrada: new Date(), // Campo requerido para FIFO
        usuario,
      },
    });
  }

  return kardexLote;
}

async function obtenerSiguienteSecuenciaKardex(
  tx: Prisma.TransactionClient,
  organizacionId: string
): Promise<number> {
  const ultimoKardex = await tx.kardex.findFirst({
    where: { KOrganizacionId: organizacionId },
    orderBy: { KOrgSecuencia: "desc" },
  });

  return (ultimoKardex?.KOrgSecuencia || 0) + 1;
}

async function obtenerSiguienteOrgSecuencia(
  tx: Prisma.TransactionClient,
  organizacionId: string
): Promise<number> {
  const ultimoMovimiento = await tx.movkar.findFirst({
    where: { MVOrganizacionId: organizacionId },
    orderBy: { MVOrgSecuencia: "desc" },
  });

  return (ultimoMovimiento?.MVOrgSecuencia || 0) + 1;
}

async function obtenerSiguienteSecuencial(
  tx: Prisma.TransactionClient,
  organizacionId: string
): Promise<number> {
  const ultimoMovimiento = await tx.movkar.findFirst({
    where: { MVOrganizacionId: organizacionId },
    orderBy: { MVSecuencial: "desc" },
  });

  return (ultimoMovimiento?.MVSecuencial || 0) + 1;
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
  usuario: string
) {
  // Buscar kardex detallado existente para la fecha (optimizado con nuevo constraint)
  // TODO: use unique constraint instead of findFirst
  let kardexDet = await tx.kardexDet.findFirst({
    where: {
      KDKardexLoteId: kardexLoteId,
      KDFecha: fecha,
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
        usuario,
      },
    });
  }

  return kardexDet;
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
    throw new Error("Kardex lote no encontrado");
  }

  const existenciaActual = Number(kardexLote.KLExistenciaFin);
  const entradasActuales = Number(kardexLote.KLEntradas);
  const salidasActuales = Number(kardexLote.KLSalidas);
  const valorEntradasActual = Number(kardexLote.KLValorEntradas);
  const valorSalidasActual = Number(kardexLote.KLValorSalidas);
  const valorInvCostoUltimo = Number(kardexLote.KLValorCostoUltimo);
  const valorInvCostoPromedio = Number(kardexLote.KLValorCostoPromedio);
  const costoPromedioActual = Number(kardexLote.KLCostoPromedio);

  if (tipoMovimiento === 1 && costo) {
    // Entrada (líneas 937-948 del COBOL - ACTU-KARL)
    const nuevaExistencia = existenciaActual + cantidad;
    const nuevoValorEntradas = valorEntradasActual + cantidad * costo;

    // En el kardex lote, el valor costo promedio es el mismo que el costo ultimo, que seria el costo de la entrada que da el usuario

    // Calcular valor costo promedio
    const nuevoValorCostoPromedio = nuevaExistencia * costo;
    const nuevoValorCostoUltimo = nuevaExistencia * costo;

    await tx.kardexLote.update({
      where: { KLId: kardexLoteId },
      data: {
        KLExistenciaFin: nuevaExistencia,
        KLEntradas: entradasActuales + cantidad,
        KLValorEntradas: nuevoValorEntradas,
        KLCostoUltimo: costo,
        KLCostoPromedio: costo,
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
  almacenId: number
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
  costoUltimo?: number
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
      59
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
        kardexPadre.KAlmacenId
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
  costo: number
) {
  const kardexDet = await tx.kardexDet.findUnique({
    where: { KDId: kardexDetId },
  });

  if (!kardexDet) {
    throw new Error("Kardex detallado no encontrado");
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

async function procesarEntrada(
  tx: Prisma.TransactionClient,
  kardex: any,
  data: MovimientoKardexDto & {
    invcaruniId: number;
    almacenId: number;
    organizacionId: string;
    ciudadId: number;
  },
  tipoMovimiento: any,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  usuario: string,
  calcularCostoPromedio: boolean
): Promise<any> {
  // Validar que el lote esté presente para entradas
  if (!data.MVLote) {
    throw new Error("El número de lote es requerido para entradas");
  }

  // 1. Crear o obtener KardexLote específico con el lote del usuario
  const kardexLote = await obtenerOCrearKardexLote(
    tx,
    kardex.KId,
    data.MVLote,
    ciudadId,
    organizacionId,
    invcaruniId,
    almacenId,
    usuario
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
    usuario
  );

  // 3. Generar secuencias para el movimiento
  const siguienteOrgSecuencia = await obtenerSiguienteOrgSecuencia(
    tx,
    organizacionId
  );
  const siguienteSecuencial = await obtenerSiguienteSecuencial(
    tx,
    organizacionId
  );

  // 4. Crear el movimiento con los datos exactos del usuario
  const nuevoMovimiento = await tx.movkar.create({
    data: {
      MVKardexDetId: kardexDet.KDId,
      MVTipoMovimientoId: data.MVTipoMovimientoId,
      MVLote: data.MVLote, // Usar lote exacto del usuario
      MVProveedorId: data.MVProveedorId,
      MVClienteId: data.MVClienteId,
      MVAlmacenId: almacenId,
      MVInvcaruniId: invcaruniId,
      MVOrganizacionId: organizacionId,
      MVFecha: data.MVFecha,
      MVPedido: data.MVPedido,
      MVNroDocumento: data.MVNroDocumento, // Usar nroDocumento separado
      MVCantidad: data.MVCantidad,
      MVCostoPrecio: data.MVCostoPrecio,
      MVDescuento: data.MVDescuento || 0,
      MVImpuesto: data.MVImpuesto || 0,
      MVOrgSecuencia: siguienteOrgSecuencia,
      MVCiudadId: ciudadId,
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
      data.MVCostoPrecio
    );

    // 5.2 Actualizar KardexLote (con fecha de última entrada)
    await actualizarKardexLote({
      tx,
      kardexLoteId: kardexLote.KLId,
      tipoMovimiento: tipoMovimiento.TTipo,
      cantidad: data.MVCantidad,
      costo: data.MVCostoPrecio,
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
      data.MVCostoPrecio
    );
  }

  return nuevoMovimiento;
}

async function procesarSalida(
  tx: Prisma.TransactionClient,
  kardex: any,
  data: MovimientoKardexDto & {
    invcaruniId: number;
    almacenId: number;
    organizacionId: string;
    ciudadId: number;
  },
  tipoMovimiento: any,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  usuario: string,
  calcularCostoPromedio: boolean
): Promise<any[]> {
  // 1. Validar inventario total suficiente en Kardex padre
  if (tipoMovimiento.TAfecta) {
    const existenciaTotal = Number(kardex.KExistenciaFin);

    if (existenciaTotal <= 0) {
      throw new Error("No puede hacer salidas con existencias en cero");
    }

    // 2. Decidir entre salida automática (FIFO) o manual
    let movimientosCreados: any[];

    if (
      data.modoSalida === "manual" &&
      data.lotesManual &&
      data.lotesManual.length > 0
    ) {
      // SALIDA MANUAL: Usar los lotes especificados por el usuario
      movimientosCreados = await procesarSalidaManual(
        tx,
        kardex.KId,
        data.lotesManual,
        data.MVNroDocumento,
        data.MVTipoMovimientoId,
        data.MVFecha,
        data.MVCostoPrecio,
        data.MVDescuento || 0,
        data.MVImpuesto || 0,
        data.MVPedido,
        organizacionId,
        invcaruniId,
        almacenId,
        ciudadId,
        data.MVProveedorId || null,
        data.MVClienteId || null,
        usuario
      );
    } else {
      // SALIDA AUTOMÁTICA: Usar lógica FIFO
      if (data.MVCantidad > existenciaTotal) {
        throw new Error("No hay existencias suficientes en inventario total");
      }

      movimientosCreados = await procesarSalidaFIFO(
        tx,
        kardex.KId,
        data.MVCantidad,
        data.MVNroDocumento,
        data.MVTipoMovimientoId,
        data.MVFecha,
        data.MVCostoPrecio,
        data.MVDescuento || 0,
        data.MVImpuesto || 0,
        data.MVPedido,
        organizacionId,
        invcaruniId,
        almacenId,
        ciudadId,
        data.MVProveedorId || null,
        data.MVClienteId || null,
        usuario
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
      usuario
    ),
  ];
}

async function crearMovimientoSinAfectarInventario(
  tx: Prisma.TransactionClient,
  kardex: any,
  data: MovimientoKardexDto & {
    invcaruniId: number;
    almacenId: number;
    organizacionId: string;
    ciudadId: number;
  },
  tipoMovimiento: any,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  usuario: string
): Promise<any> {
  // Validar que el lote esté presente para movimientos que no afectan inventario
  if (!data.MVLote) {
    throw new Error(
      "El número de lote es requerido para este tipo de movimiento"
    );
  }

  // Para movimientos que no afectan inventario, crear con el lote del usuario
  const kardexLote = await obtenerOCrearKardexLote(
    tx,
    kardex.KId,
    data.MVLote,
    ciudadId,
    organizacionId,
    invcaruniId,
    almacenId,
    usuario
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
    usuario
  );

  const siguienteOrgSecuencia = await obtenerSiguienteOrgSecuencia(
    tx,
    organizacionId
  );
  const siguienteSecuencial = await obtenerSiguienteSecuencial(
    tx,
    organizacionId
  );

  return await tx.movkar.create({
    data: {
      MVKardexDetId: kardexDet.KDId,
      MVTipoMovimientoId: data.MVTipoMovimientoId,
      MVLote: data.MVLote,
      MVProveedorId: data.MVProveedorId,
      MVClienteId: data.MVClienteId,
      MVAlmacenId: almacenId,
      MVInvcaruniId: invcaruniId,
      MVOrganizacionId: organizacionId,
      MVFecha: data.MVFecha,
      MVPedido: data.MVPedido,
      MVNroDocumento: data.MVNroDocumento,
      MVCantidad: data.MVCantidad,
      MVCostoPrecio: data.MVCostoPrecio,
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
  kardexId: number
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

async function procesarSalidaManual(
  tx: Prisma.TransactionClient,
  kardexId: number,
  lotesManual: Array<{ lote: number; cantidad: number }>,
  nroDocumento: number,
  tipoMovimientoId: number,
  fecha: Date,
  costoPrecio: number,
  descuento: number,
  impuesto: number,
  pedido: number,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  proveedorId: number | null,
  clienteId: number | null,
  usuario: string
): Promise<any[]> {
  const movimientosCreados = [];

  // Procesar cada lote especificado por el usuario
  for (const loteEspecificado of lotesManual) {
    // 1. Buscar el KardexLote específico por número de lote
    const kardexLote = await tx.kardexLote.findFirst({
      where: {
        KLKardexId: kardexId,
        KLLote: loteEspecificado.lote,
        KLExistenciaFin: {
          gt: 0, // Verificar que tenga inventario
        },
      },
    });

    if (!kardexLote) {
      throw new Error(
        `El lote ${loteEspecificado.lote} no existe o no tiene inventario disponible`
      );
    }

    // 2. Validar que el lote tenga suficiente existencia
    const existenciaLote = Number(kardexLote.KLExistenciaFin);
    if (loteEspecificado.cantidad > existenciaLote) {
      throw new Error(
        `El lote ${loteEspecificado.lote} solo tiene ${existenciaLote} unidades disponibles. Solicitó: ${loteEspecificado.cantidad}`
      );
    }

    // 3. Crear movimiento para este lote específico
    const movimiento = await crearMovimientoPorLote(
      tx,
      kardexLote,
      loteEspecificado.cantidad,
      nroDocumento,
      tipoMovimientoId,
      fecha,
      costoPrecio,
      descuento,
      impuesto,
      pedido,
      organizacionId,
      invcaruniId,
      almacenId,
      ciudadId,
      proveedorId,
      clienteId,
      usuario
    );

    movimientosCreados.push(movimiento);
  }

  return movimientosCreados;
}

async function procesarSalidaFIFO(
  tx: Prisma.TransactionClient,
  kardexId: number,
  cantidadSolicitada: number,
  nroDocumento: number,
  tipoMovimientoId: number,
  fecha: Date,
  costoPrecio: number,
  descuento: number,
  impuesto: number,
  pedido: number,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  proveedorId: number | null,
  clienteId: number | null,
  usuario: string
): Promise<any[]> {
  // 1. Buscar lotes con inventario disponible (ordenados FIFO)
  const lotesDisponibles = await buscarLotesConInventario(tx, kardexId);

  if (lotesDisponibles.length === 0) {
    throw new Error("No hay lotes con inventario disponible");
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
      descuento,
      impuesto,
      pedido,
      organizacionId,
      invcaruniId,
      almacenId,
      ciudadId,
      proveedorId,
      clienteId,
      usuario
    );

    movimientosCreados.push(movimiento);
    cantidadRestante -= cantidadADescontar;
  }

  // 4. Verificar que se pudo completar toda la cantidad solicitada
  if (cantidadRestante > 0) {
    throw new Error(
      `No hay suficiente inventario. Faltante: ${cantidadRestante}`
    );
  }

  return movimientosCreados;
}

async function crearMovimientoPorLote(
  tx: Prisma.TransactionClient,
  kardexLote: any,
  cantidad: number,
  nroDocumento: number,
  tipoMovimientoId: number,
  fecha: Date,
  costoPrecio: number,
  descuento: number,
  impuesto: number,
  pedido: number,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  proveedorId: number | null,
  clienteId: number | null,
  usuario: string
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
    usuario
  );

  // 2. Generar secuencias para el movimiento
  const siguienteOrgSecuencia = await obtenerSiguienteOrgSecuencia(
    tx,
    organizacionId
  );
  const siguienteSecuencial = await obtenerSiguienteSecuencial(
    tx,
    organizacionId
  );

  // 3. Crear el movimiento con el lote específico del kardexLote
  const nuevoMovimiento = await tx.movkar.create({
    data: {
      MVKardexDetId: kardexDet.KDId,
      MVTipoMovimientoId: tipoMovimientoId,
      MVLote: kardexLote.KLLote, // Usar el lote específico del KardexLote
      MVProveedorId: proveedorId,
      MVClienteId: clienteId,
      MVAlmacenId: almacenId,
      MVInvcaruniId: invcaruniId,
      MVOrganizacionId: organizacionId,
      MVFecha: fecha,
      MVPedido: pedido,
      MVNroDocumento: nroDocumento, // Usar el nroDocumento original del usuario
      MVCantidad: cantidad,
      MVCostoPrecio: costoPrecio,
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
    costoPrecio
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
