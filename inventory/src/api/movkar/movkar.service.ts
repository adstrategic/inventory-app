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

  // Buscar en KardexDet para obtener existencias (optimizado con campos desnormalizados)
  const kardexDet = await prisma.kardexDet.findFirst({
    where: {
      KDOrganizacionId: organizacionId,
      KDInvcaruniId: invcaruniId,
      KDAlmacenId: almacenId,
    },
    orderBy: {
      creadoOModificado: "desc",
    },
  });

  if (!kardexDet) {
    throw new Error("No se encontró registro en kardex - verifique");
  }

  const existenciaActual = Number(kardexDet.KDExistenciaFin);

  // Validaciones como en COBOL líneas 545-565
  if (existenciaActual <= 0) {
    throw new Error("No puede hacer salidas con existencias en cero");
  }

  if (data.cantidad > existenciaActual) {
    throw new Error("No hay existencias suficientes");
  }

  return { valido: true, existenciaActual };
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

    // 2. Validar mes cerrado (líneas 314-318 del COBOL)
    await validarMesCerrado(data.MVFecha, organizacionId);

    // 3. Obtener o crear jerarquía completa de kardex
    // 3.1 Kardex padre (producto-almacén)
    const kardex = await obtenerOCrearKardex(
      tx,
      organizacionId,
      invcaruniId,
      almacenId,
      usuario
    );

    // 3.2 Kardex lote (producto-almacén-lote-ciudad)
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

    // 4. Validar existencias para salidas (usando kardex lote)
    if (tipoMovimiento.TTipo === 2 && tipoMovimiento.TAfecta) {
      const existenciaLote = Number(kardex.KExistenciaFin);

      if (existenciaLote <= 0) {
        throw new Error(
          "No puede hacer salidas con existencias en cero en este lote"
        );
      }

      if (data.MVCantidad > existenciaLote) {
        throw new Error("No hay existencias suficientes en este lote");
      }
    }

    // 5. Validar proveedor/cliente según tipo
    await validarProveedorCliente(
      tipoMovimiento,
      data.MVProveedorId || null,
      data.MVClienteId || null,
      organizacionId
    );

    // 6. Obtener o crear KardexDet (por fecha)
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

    // 7. Generar secuencias para el movimiento (separadas)
    const siguienteOrgSecuencia = await obtenerSiguienteOrgSecuencia(
      tx,
      organizacionId
    );
    const siguienteSecuencial = await obtenerSiguienteSecuencial(
      tx,
      organizacionId
    );

    // 8. Crear el movimiento
    const nuevoMovimiento = await tx.movkar.create({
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
        // TODO: usar lote como nro documento por ahora despues cambiar
        MVNroDocumento: data.MVLote,
        MVCantidad: data.MVCantidad,
        MVCostoPrecio: data.MVCostoPrecio,
        MVDescuento: data.MVDescuento || 0,
        MVImpuesto: data.MVImpuesto || 0,
        MVOrgSecuencia: siguienteOrgSecuencia,
        MVCiudadId: ciudadId,
        MVSecuencial: siguienteSecuencial,
        usuario,
      },
    });

    // 9. Actualizar toda la jerarquía de kardex (solo si afecta inventario)
    if (tipoMovimiento.TAfecta) {
      // 9.1 Actualizar KardexDet (por fecha)
      await actualizarKardexDet(
        tx,
        kardexDet.KDId,
        tipoMovimiento.TTipo,
        data.MVCantidad,
        data.MVCostoPrecio
      );

      // 9.2 Actualizar KardexLote (por lote) - NUEVO
      if (tipoMovimiento.TTipo === 1) {
        await actualizarKardexLote({
          tx,
          kardexLoteId: kardexLote.KLId,
          tipoMovimiento: tipoMovimiento.TTipo,
          cantidad: data.MVCantidad,
          costo: data.MVCostoPrecio,
        });
      } else {
        await actualizarKardexLote({
          tx,
          kardexLoteId: kardexLote.KLId,
          tipoMovimiento: tipoMovimiento.TTipo,
          cantidad: data.MVCantidad,
          costoPromedio: Number(kardex.KCostoPromedio),
        });
      }

      // 9.3 Actualizar Kardex padre (totales) - NUEVO
      await actualizarKardexPadre(tx, kardex.KId);
    }

    return nuevoMovimiento;
  });
};

// ===============================================
// FUNCIONES AUXILIARES
// ===============================================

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
        KFechaUltimoConteo: new Date(),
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
}: {
  tx: Prisma.TransactionClient;
  kardexLoteId: number;
  tipoMovimiento: number;
  cantidad: number;
  costo?: number;
  costoPromedio?: number;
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
      },
    });
  } else {
    // Salida (líneas 949-960 del COBOL)
    const nuevaExistencia = existenciaActual - cantidad;
    const nuevoValorSalidas = valorSalidasActual + cantidad * costoPromedio!;

    // Calcular valor costo promedio
    const nuevoValorCostoPromedio = nuevaExistencia * costoPromedio!;
    const nuevoValorCostoUltimo = nuevaExistencia * costoPromedio!;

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

async function actualizarKardexPadre(
  tx: Prisma.TransactionClient,
  kardexId: number
) {
  // Sumar todos los lotes para actualizar el kardex padre
  const totales = await tx.kardexLote.aggregate({
    where: { KLKardexId: kardexId },
    _sum: {
      KLExistenciaFin: true,
      KLEntradas: true,
      KLSalidas: true,
      KLValorEntradas: true,
      KLValorSalidas: true,
    },
    _avg: {
      KLCostoPromedio: true,
    },
  });

  await tx.kardex.update({
    where: { KId: kardexId },
    data: {
      KExistenciaFin: totales._sum.KLExistenciaFin || 0,
      KEntradas: totales._sum.KLEntradas || 0,
      KSalidas: totales._sum.KLSalidas || 0,
      KValorEntradas: totales._sum.KLValorEntradas || 0,
      KValorSalidas: totales._sum.KLValorSalidas || 0,
      KCostoPromedio: totales._avg.KLCostoPromedio || 0,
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
