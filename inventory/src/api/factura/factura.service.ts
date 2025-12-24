import {
  Prisma,
  EstadoDispatchOrder,
  EstadoFactura,
} from "../../generated/prisma/client";
import { prisma } from "../../core/db";
import { ListFacturasQuery, CrearFacturaDto } from "./factura.validator";
import { crearMovimientoConTx } from "../movkar/movkar.service";
import { FormFieldError } from "../../errors/FormFieldError";
import {
  EntityNotFoundError,
  EntityValidationError,
} from "../../errors/EntityErrors";

// ===== INTERFACES =====

interface CalculatedTotals {
  facturau: {
    productoId: number;
    cantidad: number;
    precioNeto: number;
    precioBruto: number;
    precioUnitario: number;
    descuento: number;
    tieneIva: boolean;
  }[];
  valorTotalNeto: number;
  valorTotalBruto: number;
}

interface ListFacturasOptions extends ListFacturasQuery {
  organizacionId: string;
  limit: number;
}

// ===== SERVICIOS DE LISTADO Y CONSULTA =====

/**
 * Lista todas las facturas con paginación y filtros
 */
export const listFacturas = async (options: ListFacturasOptions) => {
  const {
    page,
    limit,
    search,
    estado,
    clienteId,
    vendedorId,
    fechaDesde,
    fechaHasta,
    organizacionId,
  } = options;

  const skip = (page - 1) * limit;

  const where: Prisma.FacturagWhereInput = {
    FGOrganizacionId: organizacionId,
    FGFacturaDeSaldo: false,
  };

  if (estado) {
    where.FGEstado = estado as EstadoFactura;
  }

  if (clienteId) {
    where.FGClienteId = clienteId;
  }

  if (vendedorId) {
    where.FGVendedorId = vendedorId;
  }

  if (fechaDesde || fechaHasta) {
    where.FGFechaCreado = {};
    if (fechaDesde) {
      where.FGFechaCreado.gte = fechaDesde;
    }
    if (fechaHasta) {
      where.FGFechaCreado.lte = fechaHasta;
    }
  }

  if (search) {
    const searchNumber = parseInt(search);
    const isNumber = !isNaN(searchNumber);
    where.OR = [
      { FGPurchaseOrder: { contains: search, mode: "insensitive" } },
      ...(isNumber ? [{ FGNro: searchNumber }] : []),
    ];
  }

  const [facturas, total] = await prisma.$transaction([
    prisma.facturag.findMany({
      where,
      skip,
      take: limit,
      orderBy: { FGFechaCreado: "desc" },
      include: {
        cltemae: true,
        vendedor: true,
        facturau: {
          include: {
            invcaruni: true,
          },
          orderBy: [{ invcaruni: { CKDescripcion: "asc" } }, { FULote: "asc" }],
        },
      },
    }),
    prisma.facturag.count({ where }),
  ]);

  return { facturas, total };
};

/**
 * Obtiene una factura por su secuencia en la organización
 */
export const getFacturaBySecuencia = async (
  orgSecuencia: number,
  organizacionId: string
) => {
  // 1. Obtener factura con todos los items
  const factura = await prisma.facturag.findUnique({
    where: {
      FGOrganizacionId_FGOrgSecuencia: {
        FGOrganizacionId: organizacionId,
        FGOrgSecuencia: orgSecuencia,
      },
    },
    include: {
      cltemae: true,
      vendedor: true,
      ciudad: {
        include: {
          estado: {
            include: {
              pais: true,
            },
          },
        },
      },
      facturau: {
        include: {
          invcaruni: {
            include: {
              grupo: true,
              unidadDeMedida: true,
            },
          },
        },
        orderBy: [{ invcaruni: { CKDescripcion: "asc" } }, { FULote: "asc" }],
      },
    },
  });

  if (!factura || !factura.FGFacturaDeSaldo) {
    throw new EntityNotFoundError(
      "Invoice not found or is not a balance invoice"
    );
  }

  return factura;
};

/**
 * Obtiene el siguiente número de factura disponible
 * Basado en COBOL lines 174-180
 */
export const getSiguienteNumeroFactura = async (organizacionId: string) => {
  const ultimoFactura = await prisma.facturag.findFirst({
    where: { FGOrganizacionId: organizacionId },
    orderBy: { FGNro: "desc" },
  });

  return (ultimoFactura?.FGNro || 0) + 1;
};

// ===== FUNCIONES AUXILIARES PARA MOVKAR =====

/**
 * Obtiene el tipo de movimiento de salida configurado para facturas/dispatch orders
 */
const obtenerTipoMovimientoFactura = async (
  organizacionId: string,
  tx: Prisma.TransactionClient
) => {
  const tipoMovimiento = await tx.tmovkar.findFirst({
    where: {
      TOrganizacionId: organizacionId,
      TTipo: 2, // Salida
      TFactura: true,
    },
  });

  if (!tipoMovimiento) {
    throw new EntityValidationError(
      "No outbound movement type configured for invoices was found. Please configure a movement type with TFactura=true."
    );
  }

  return tipoMovimiento;
};

/**
 * Obtiene el primer almacén de la organización
 */
const obtenerAlmacenParaFactura = async (
  organizacionId: string,
  tx: Prisma.TransactionClient
) => {
  const almacen = await tx.almacen.findFirst({
    where: {
      ALOrganizacionId: organizacionId,
    },
    orderBy: {
      ALOrgSecuencia: "asc",
    },
  });

  if (!almacen) {
    throw new EntityValidationError(
      "No warehouse registered for the organization was found. Please register at least one warehouse."
    );
  }

  return almacen;
};

/**
 * Obtiene el tipo de movimiento de entrada configurado para devoluciones
 * Busca: TTipo: 1 (Entrada), TAfecta: true
 */
const obtenerTipoMovimientoDevolucion = async (
  organizacionId: string,
  tx: Prisma.TransactionClient
) => {
  const tipoMovimiento = await tx.tmovkar.findFirst({
    where: {
      TOrganizacionId: organizacionId,
      TTipo: 1, // Entrada
      TAfecta: true,
      TRecalcular: false,
    },
  });

  if (!tipoMovimiento) {
    throw new EntityValidationError(
      "No inbound movement type configured for returns was found. " +
        "Please configure a movement type with TTipo=1 (Inbound) and TAfecta=true."
    );
  }

  return tipoMovimiento;
};

// ===== CREACIÓN Y ACTUALIZACIÓN =====

export const createFactura = async (data: CrearFacturaDto, usuario: string) => {
  return prisma.$transaction(async (tx) => {
    // 1. Validar que el dispatch order existe
    const dispatchOrder = await tx.dispatchOrderG.findUnique({
      where: { DOGId: data.dispatchOrderId },
    });
    if (
      !dispatchOrder ||
      dispatchOrder.DOGEstado !== EstadoDispatchOrder.DISPATCHED
    ) {
      throw new EntityNotFoundError(
        "Dispatch order not found or is not dispatched"
      );
    }

    // 2. Obtener tipos de movimiento para distinguir items originales de devoluciones
    const tipoMovimientoSalida = await obtenerTipoMovimientoFactura(
      dispatchOrder.DOGOrganizacionId,
      tx
    );
    const tipoMovimientoEntrada = await obtenerTipoMovimientoDevolucion(
      dispatchOrder.DOGOrganizacionId,
      tx
    );

    // 3. Obtener todos los items del dispatch order (originales + devoluciones)
    const dispatchOrderItems = await tx.dispatchOrderU.findMany({
      where: {
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: dispatchOrder.DOGOrganizacionId,
      },
      include: {
        tipoMovimiento: true,
      },
    });

    // 4. Separar items originales (salida) de devoluciones (entrada)
    const itemsOriginales = dispatchOrderItems.filter(
      (item) => item.tipoMovimiento.TId === tipoMovimientoSalida.TId
    );
    const itemsDevolucion = dispatchOrderItems.filter(
      (item) => item.tipoMovimiento.TId === tipoMovimientoEntrada.TId
    );

    // 5. Agrupar devoluciones por producto+lote para calcular cantidad devuelta
    const devolucionesPorItem = new Map<string, number>();
    for (const devolucion of itemsDevolucion) {
      if (devolucion.DOULote) {
        const key = `${devolucion.DOUInvcaruniId}-${devolucion.DOULote}`;
        const cantidadActual = devolucionesPorItem.get(key) || 0;
        devolucionesPorItem.set(
          key,
          cantidadActual + Number(devolucion.DOUCantidad)
        );
      }
    }

    // 6. Calcular cantidades netas y ajustar precios para cada item original
    const itemsAjustados: Array<{
      item: (typeof itemsOriginales)[0];
      cantidadNeta: number;
      vrBrutoAjustado: number;
      vrNetoAjustado: number;
    }> = [];

    let todosItemsDevueltos = true;

    for (const item of itemsOriginales) {
      if (!item.DOULote) {
        // Items sin lote no se pueden devolver, incluir como están
        itemsAjustados.push({
          item,
          cantidadNeta: Number(item.DOUCantidad),
          vrBrutoAjustado: Number(item.DOUVrBruto),
          vrNetoAjustado: Number(item.DOUVrNeto),
        });
        if (Number(item.DOUCantidad) > 0) {
          todosItemsDevueltos = false;
        }
        continue;
      }

      const key = `${item.DOUInvcaruniId}-${item.DOULote}`;
      // Si no hay devoluciones para este item, cantidadDevuelta será 0
      const cantidadDevuelta = devolucionesPorItem.get(key) || 0;
      const cantidadOriginal = Number(item.DOUCantidad);
      const cantidadNeta = cantidadOriginal - cantidadDevuelta;

      if (cantidadNeta > 0) {
        todosItemsDevueltos = false;
      }

      if (cantidadNeta <= 0) {
        // Item completamente devuelto, no incluir en factura
        continue;
      }

      // Calcular el factor de proporción: cantidadNeta / cantidadOriginal
      // Si no hay devoluciones, factorProporcion = 1 (precios sin cambios)
      const factorProporcion = cantidadNeta / cantidadOriginal;
      const vrBrutoAjustado = Number(item.DOUVrBruto) * factorProporcion;
      const vrNetoAjustado = Number(item.DOUVrNeto) * factorProporcion;

      itemsAjustados.push({
        item,
        cantidadNeta,
        vrBrutoAjustado: Math.round(vrBrutoAjustado),
        vrNetoAjustado: Math.round(vrNetoAjustado),
      });
    }

    // 7. Determinar estado de la factura
    const estadoFactura = todosItemsDevueltos
      ? EstadoFactura.ANULATED
      : EstadoFactura.ACTIVE;

    // 8. Calcular totales de la factura desde items ajustados
    const valorTotalNeto = itemsAjustados.reduce(
      (sum, item) => sum + item.vrNetoAjustado,
      0
    );
    const valorTotalBruto = itemsAjustados.reduce(
      (sum, item) => sum + item.vrBrutoAjustado,
      0
    );

    // 9. Crear factura header
    const factura = await tx.facturag.create({
      data: {
        FGOrganizacionId: dispatchOrder.DOGOrganizacionId,
        FGNro: dispatchOrder.DOGNro,
        FGOrgSecuencia: dispatchOrder.DOGOrgSecuencia,
        FGClienteId: dispatchOrder.DOGClienteId,
        FGVendedorId: dispatchOrder.DOGVendedorId,
        FGPago: dispatchOrder.DOGPago,
        FGValorTotalNeto: valorTotalNeto,
        FGValorTotalBruto: valorTotalBruto,
        FGEstado: estadoFactura,
        FGFacturaDeSaldo: false,
        FGFechaCreado: dispatchOrder.DOGFechaCreado,
        FGFechaVencimiento: dispatchOrder.DOGFechaCreado,
        FGTelefono1: dispatchOrder.DOGTelefono1,
        FGTelefono2: dispatchOrder.DOGTelefono2 || null,
        FGCorreo1: dispatchOrder.DOGCorreo1,
        FGCorreo2: dispatchOrder.DOGCorreo2 || null,
        FGDireccionEntrega: dispatchOrder.DOGDireccionEntrega,
        FGCiudadId: dispatchOrder.DOGCiudadId,
        FGCondicion1: dispatchOrder.DOGCondicion1 || null,
        FGCondicion2: dispatchOrder.DOGCondicion2 || null,
        FGCondicion3: dispatchOrder.DOGCondicion3 || null,
        usuario,
      },
    });

    // 10. Crear items de factura solo para items con cantidad neta > 0
    const facturaItems = itemsAjustados.map(
      ({ item, cantidadNeta, vrBrutoAjustado, vrNetoAjustado }) => ({
        FUOrganizacionId: dispatchOrder.DOGOrganizacionId,
        FUFacturaId: factura.FGId,
        FUInvcaruniId: item.DOUInvcaruniId,
        FUNro: item.DOUNro,
        FUCantidad: cantidadNeta,
        FUVrUnitario: item.DOUVrUnitario,
        FUDescuento: item.DOUDescuento,
        FUVrNeto: vrNetoAjustado,
        FUVrBruto: vrBrutoAjustado,
        FUDetalle: item.DOUDetalle,
        FUTieneImpuesto: item.DOUTieneImpuesto,
        FULote: item.DOULote,
        usuario,
      })
    );

    // 11. Crear items de factura
    if (facturaItems.length > 0) {
      await tx.facturau.createMany({
        data: facturaItems,
      });
    }

    // 12. Actualizar dispatch order a estado INVOICED
    await tx.dispatchOrderG.update({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: dispatchOrder.DOGOrganizacionId,
          DOGOrgSecuencia: dispatchOrder.DOGOrgSecuencia,
        },
      },
      data: {
        DOGEstado: EstadoDispatchOrder.INVOICED,
        DOGFechaFacturacion: new Date(),
      },
    });

    return factura;
  });
};

/**
 * Obtiene los movimientos de salida (Movkar) para una factura
 * Nota: Esta función se mantiene para uso futuro
 */
export const obtenerMovimientosSalida = async (
  dispatchOrderId: number,
  organizacionId: string
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Obtener dispatch order
    const dispatchOrder = await tx.dispatchOrderG.findUnique({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: dispatchOrderId,
        },
      },
    });

    if (!dispatchOrder) {
      throw new EntityNotFoundError("Dispatch order not found");
    }

    // 2. Obtener tipo de movimiento de salida para facturas
    const tipoMovimientoSalida = await obtenerTipoMovimientoFactura(
      organizacionId,
      tx
    );

    // 3. Buscar movimientos de salida por número de documento
    const movimientos = await tx.movkar.findMany({
      where: {
        MVOrganizacionId: organizacionId,
        MVNroDocumento: dispatchOrder.DOGNro,
        MVTipoMovimientoId: tipoMovimientoSalida.TId,
        MVClienteId: dispatchOrder.DOGClienteId,
      },
      include: {
        invcaruni: {
          select: {
            CKId: true,
            CKDescripcion: true,
          },
        },
      },
      orderBy: { MVSecuencial: "asc" },
    });

    return movimientos;
  });
};

/**
 * Obtiene los items de un dispatch order que están disponibles para devolución
 * Solo disponible para dispatch orders en estado DISPATCHED
 * Calcula: cantidad disponible = cantidad original - cantidad ya devuelta
 * Nota: Esta función se mantiene para uso futuro
 */
export const obtenerItemsDisponiblesParaDevolucion = async (
  dispatchOrderId: number,
  organizacionId: string
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Validar dispatch order
    const dispatchOrder = await tx.dispatchOrderG.findUnique({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: dispatchOrderId,
        },
      },
    });

    if (!dispatchOrder) {
      throw new EntityNotFoundError("Dispatch order not found");
    }

    // 2. Validar que esté en estado DISPATCHED
    if (dispatchOrder.DOGEstado !== EstadoDispatchOrder.DISPATCHED) {
      throw new EntityValidationError(
        "Returns can only be created for DISPATCHED dispatch orders"
      );
    }

    // 3. Obtener tipo de movimiento de salida (para identificar items originales)
    const tipoMovimientoSalida = await obtenerTipoMovimientoFactura(
      organizacionId,
      tx
    );

    // 4. Obtener items originales (solo items de salida, no devoluciones)
    const itemsOriginales = await tx.dispatchOrderU.findMany({
      where: {
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: organizacionId,
        DOUTipoMovimientoId: tipoMovimientoSalida.TId, // Solo items de salida
      },
      include: {
        invcaruni: {
          include: {
            grupo: true,
            unidadDeMedida: true,
          },
        },
      },
      orderBy: [{ invcaruni: { CKDescripcion: "asc" } }, { DOULote: "asc" }],
    });

    // 5. Obtener tipo de movimiento de entrada para devoluciones
    const tipoMovimientoEntrada = await obtenerTipoMovimientoDevolucion(
      organizacionId,
      tx
    );

    // 6. Obtener items de devolución existentes (para calcular cantidad ya devuelta)
    const itemsDevolucion = await tx.dispatchOrderU.findMany({
      where: {
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: organizacionId,
        DOUTipoMovimientoId: tipoMovimientoEntrada.TId,
      },
    });

    // 7. Agrupar devoluciones por producto+lote para calcular total devuelto
    const devolucionesPorItem = new Map<string, number>();
    for (const devolucion of itemsDevolucion) {
      if (devolucion.DOULote) {
        const key = `${devolucion.DOUInvcaruniId}-${devolucion.DOULote}`;
        const cantidadActual = devolucionesPorItem.get(key) || 0;
        devolucionesPorItem.set(key, cantidadActual + devolucion.DOUCantidad);
      }
    }

    // 8. Calcular cantidad disponible para cada item original
    const itemsDisponibles = itemsOriginales
      .map((item) => {
        if (!item.DOULote) {
          return null; // Items sin lote no se pueden devolver
        }

        const key = `${item.DOUInvcaruniId}-${item.DOULote}`;
        const cantidadYaDevuelta = devolucionesPorItem.get(key) || 0;
        const cantidadDisponible = item.DOUCantidad - cantidadYaDevuelta;

        // Solo incluir items que tienen cantidad disponible > 0
        if (cantidadDisponible <= 0) {
          return null;
        }

        return {
          DOUId: item.DOUId,
          producto: {
            CKId: item.invcaruni.CKId,
            CKDescripcion: item.invcaruni.CKDescripcion,
            grupo: item.invcaruni.grupo,
            unidadDeMedida: item.invcaruni.unidadDeMedida,
          },
          lote: item.DOULote,
          cantidadOriginal: item.DOUCantidad,
          cantidadYaDevuelta,
          cantidadDisponible,
          precioUnitario: item.DOUVrUnitario,
          tieneImpuesto: item.DOUTieneImpuesto,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    return itemsDisponibles;
  });
};

/**
 * Crea items de devolución en un dispatch order y crea los movimientos de inventario inmediatamente
 * Solo disponible para dispatch orders en estado DISPATCHED
 * Al confirmar se crean los items Y los movimientos de entrada
 * Nota: Esta función se mantiene para uso futuro
 */
export const crearDevoluciones = async (
  dispatchOrderId: number,
  devoluciones: Array<{
    DOUId: number; // ID del item original
    DOUCantidad: number; // Cantidad a devolver
  }>,
  organizacionId: string,
  usuario: string
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Validar dispatch order
    const dispatchOrder = await tx.dispatchOrderG.findUnique({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: dispatchOrderId,
        },
      },
    });

    if (!dispatchOrder) {
      throw new EntityNotFoundError("Dispatch order not found");
    }

    // 2. Validar que esté en estado DISPATCHED
    if (dispatchOrder.DOGEstado !== EstadoDispatchOrder.DISPATCHED) {
      throw new EntityValidationError(
        "Returns can only be created for DISPATCHED dispatch orders"
      );
    }

    // 3. Obtener tipos de movimiento
    const tipoMovimientoSalida = await obtenerTipoMovimientoFactura(
      organizacionId,
      tx
    );
    const tipoMovimientoEntrada = await obtenerTipoMovimientoDevolucion(
      organizacionId,
      tx
    );

    // 4. Obtener almacén
    const almacen = await obtenerAlmacenParaFactura(organizacionId, tx);

    // 5. Obtener items originales y validar
    const itemsOriginales = await tx.dispatchOrderU.findMany({
      where: {
        DOUId: { in: devoluciones.map((d) => d.DOUId) },
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: organizacionId,
        DOUTipoMovimientoId: tipoMovimientoSalida.TId,
      },
      include: {
        invcaruni: true,
      },
    });

    if (itemsOriginales.length !== devoluciones.length) {
      throw new EntityValidationError(
        "Some items were not found or are not valid"
      );
    }

    // 6. Obtener devoluciones existentes para calcular cantidad disponible
    const itemsDevolucionExistentes = await tx.dispatchOrderU.findMany({
      where: {
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: organizacionId,
        DOUTipoMovimientoId: tipoMovimientoEntrada.TId,
      },
    });

    const devolucionesPorItem = new Map<string, number>();
    for (const devolucion of itemsDevolucionExistentes) {
      if (devolucion.DOULote) {
        const key = `${devolucion.DOUInvcaruniId}-${devolucion.DOULote}`;
        const cantidadActual = devolucionesPorItem.get(key) || 0;
        devolucionesPorItem.set(key, cantidadActual + devolucion.DOUCantidad);
      }
    }

    // 7. Validar y preparar items de devolución
    const itemsACrear: Array<{
      DOUNro: number;
      DOUOrganizacionId: string;
      DOUInvcaruniId: number;
      DOUDispatchOrderGId: number;
      DOUTipoMovimientoId: number;
      DOUCantidad: number;
      DOUVrBruto: number;
      DOUVrNeto: number;
      DOUVrUnitario: number;
      DOUDescuento: number;
      DOUTieneImpuesto: boolean;
      DOUDetalle: string;
      DOUReservado: boolean;
      DOULote: number;
      DOUModoSalida: "MANUAL";
      usuario: string;
    }> = [];

    const movimientosACrear: Array<{
      itemOriginal: (typeof itemsOriginales)[0];
      cantidad: number;
      lote: number;
    }> = [];

    for (const devolucion of devoluciones) {
      const itemOriginal = itemsOriginales.find(
        (item) => item.DOUId === devolucion.DOUId
      );

      if (!itemOriginal) {
        throw new EntityNotFoundError(
          `Original item ${devolucion.DOUId} not found`
        );
      }

      if (!itemOriginal.DOULote) {
        throw new EntityValidationError(
          `Item ${itemOriginal.invcaruni.CKDescripcion} does not have a lot assigned`
        );
      }

      // Validar cantidad disponible
      const key = `${itemOriginal.DOUInvcaruniId}-${itemOriginal.DOULote}`;
      const cantidadYaDevuelta = devolucionesPorItem.get(key) || 0;
      const cantidadDisponible = itemOriginal.DOUCantidad - cantidadYaDevuelta;

      if (devolucion.DOUCantidad > cantidadDisponible) {
        throw new EntityValidationError(
          `Return quantity (${devolucion.DOUCantidad}) exceeds available quantity (${cantidadDisponible}) for product ${itemOriginal.invcaruni.CKDescripcion}, lot ${itemOriginal.DOULote}`
        );
      }

      if (devolucion.DOUCantidad <= 0) {
        throw new EntityValidationError(
          `Return quantity must be greater than 0 for product ${itemOriginal.invcaruni.CKDescripcion}`
        );
      }

      // Calcular valores financieros (usar los mismos del item original)
      const precioUnitario = itemOriginal.DOUVrUnitario;
      const descuento = itemOriginal.DOUDescuento;
      const productoTieneIva = Number(itemOriginal.invcaruni.CKIva) > 0;

      const precioBruto = devolucion.DOUCantidad * precioUnitario;
      let subtotalNeto = precioBruto;
      if (descuento > 0) {
        const valorDescuento = precioUnitario * (descuento / 100);
        const precioConDescuento = precioUnitario - valorDescuento;
        subtotalNeto = devolucion.DOUCantidad * precioConDescuento;
      }

      let valorIva = 0;
      if (productoTieneIva && itemOriginal.DOUTieneImpuesto) {
        valorIva = subtotalNeto * (Number(itemOriginal.invcaruni.CKIva) / 100);
      }

      const precioNeto = subtotalNeto + valorIva;

      itemsACrear.push({
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: organizacionId,
        DOUInvcaruniId: itemOriginal.DOUInvcaruniId,
        DOUDispatchOrderGId: dispatchOrder.DOGId,
        DOUTipoMovimientoId: tipoMovimientoEntrada.TId, // Tipo de entrada
        DOUCantidad: devolucion.DOUCantidad,
        DOUVrBruto: Math.round(-precioBruto), // ✅ NEGATIVO para que reste del total
        DOUVrNeto: Math.round(-precioNeto), // ✅ NEGATIVO para que reste del total
        DOUVrUnitario: precioUnitario,
        DOUDescuento: descuento,
        DOUTieneImpuesto: itemOriginal.DOUTieneImpuesto,
        DOUDetalle: `Return of item ${itemOriginal.DOUId}`,
        DOUReservado: false,
        DOULote: itemOriginal.DOULote,
        DOUModoSalida: "MANUAL",
        usuario,
      });

      // Guardar información para crear movimientos
      movimientosACrear.push({
        itemOriginal,
        cantidad: devolucion.DOUCantidad,
        lote: itemOriginal.DOULote,
      });
    }

    // 8. Crear items de devolución
    await tx.dispatchOrderU.createMany({
      data: itemsACrear,
    });

    // 9. Crear movimientos de inventario de ENTRADA inmediatamente
    const fechaDevolucion = new Date();
    for (const movimiento of movimientosACrear) {
      const { itemOriginal, cantidad, lote } = movimiento;

      // Validar kardex y lote
      const kardex = await tx.kardex.findFirst({
        where: {
          KOrganizacionId: organizacionId,
          KInvcaruniId: itemOriginal.DOUInvcaruniId,
          KAlmacenId: almacen.ALId,
        },
      });

      if (!kardex) {
        throw new EntityValidationError(
          `No kardex found for product ${itemOriginal.invcaruni.CKDescripcion}`
        );
      }

      const kardexLote = await tx.kardexLote.findFirst({
        where: {
          KLKardexId: kardex.KId,
          KLLote: lote,
          KLOrganizacionId: organizacionId,
        },
      });

      if (!kardexLote) {
        throw new EntityValidationError(
          `Lot ${lote} not found for product ${itemOriginal.invcaruni.CKDescripcion}`
        );
      }

      // Calcular MVImpuesto
      const mvImpuesto = itemOriginal.DOUTieneImpuesto
        ? Number(itemOriginal.invcaruni.CKIva)
        : 0;

      // Crear movimiento de ENTRADA
      await crearMovimientoConTx(
        tx,
        {
          MVTipoMovimientoId: tipoMovimientoEntrada.TId,
          MVCantidad: cantidad,
          MVClienteId: dispatchOrder.DOGClienteId,
          MVProveedorId: null,
          MVNroDocumento: dispatchOrder.DOGNro,
          MVFecha: fechaDevolucion,
          MVPedido: 0,
          MVCostoPrecio: 0, // Se calcula automáticamente para entradas
          MVDescuento: Number(itemOriginal.DOUDescuento),
          MVImpuesto: mvImpuesto,
          MVEsCostoTemporalCero: false,
          MVLote: lote,
          invcaruniId: itemOriginal.DOUInvcaruniId,
          almacenId: almacen.ALId,
          organizacionId: organizacionId,
          ciudadId: dispatchOrder.DOGCiudadId,
        },
        usuario,
        true // Activar opcion de devolucion
      );
    }

    // 10. Recalcular totales del dispatch order
    const todosLosItems = await tx.dispatchOrderU.findMany({
      where: {
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: organizacionId,
      },
    });

    const valorTotalNeto = todosLosItems.reduce(
      (sum, item) => sum + Number(item.DOUVrNeto),
      0
    );
    const valorTotalBruto = todosLosItems.reduce(
      (sum, item) => sum + Number(item.DOUVrBruto),
      0
    );

    await tx.dispatchOrderG.update({
      where: { DOGId: dispatchOrder.DOGId },
      data: {
        DOGValorTotalNeto: valorTotalNeto,
        DOGValorTotalBruto: valorTotalBruto,
      },
    });

    // 11. Retornar items creados
    const itemsCreados = await tx.dispatchOrderU.findMany({
      where: {
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: organizacionId,
        DOUTipoMovimientoId: tipoMovimientoEntrada.TId,
      },
      include: {
        invcaruni: true,
      },
      orderBy: { DOUId: "desc" },
      take: itemsACrear.length,
    });

    return itemsCreados;
  });
};
