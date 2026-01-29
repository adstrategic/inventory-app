import { prisma } from "../../core/db";
import {
  Prisma,
  EstadoDispatchOrder,
  DocumentType,
  EstadoReserva,
} from "../../generated/prisma/client";
import { TipoPropositoMovkar } from "../../generated/prisma/enums";
import {
  CrearDispatchOrderDto,
  ActualizarDispatchOrderDto,
  DispatchOrderItemDto,
  ListDispatchOrdersQuery,
  EmitirDispatchOrderDto,
} from "./dispatch-order.validator";
import { handlePrismaError } from "../../utils/prismaErrorHandler";
import {
  crearMovimientoConTx,
  obtenerCostoPromedioProducto,
  obtenerLotesParaSalida,
} from "../movkar/movkar.service";
import { uploadDocument } from "../documents/documents.service";
import { Express } from "express-serve-static-core";
import {
  getReservedQuantityByLote,
  consumeReservationsForDispatchOrder,
} from "../reservations/reservations.service";

// ===== INTERFACES =====

interface CalculatedTotals {
  dispatchOrderU: {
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

interface ListDispatchOrdersOptions extends ListDispatchOrdersQuery {
  organizacionId: string;
  limit: number;
}

// ===== SERVICIOS DE LISTADO Y CONSULTA =====

/**
 * Lista todas las dispatch orders con paginación y filtros
 */
export const listDispatchOrders = async (
  options: ListDispatchOrdersOptions,
) => {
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

  const where: Prisma.DispatchOrderGWhereInput = {
    DOGOrganizacionId: organizacionId,
  };

  if (estado) {
    where.DOGEstado = estado as EstadoDispatchOrder;
  }

  if (clienteId) {
    where.DOGClienteId = clienteId;
  }

  if (vendedorId) {
    where.DOGVendedorId = vendedorId;
  }

  if (fechaDesde || fechaHasta) {
    where.DOGFechaCreado = {};
    if (fechaDesde) {
      where.DOGFechaCreado.gte = fechaDesde;
    }
    if (fechaHasta) {
      where.DOGFechaCreado.lte = fechaHasta;
    }
  }

  if (search) {
    const searchNumber = parseInt(search);
    const isNumber = !isNaN(searchNumber);
    where.OR = [
      { DOGPurchaseOrder: { contains: search, mode: "insensitive" } },
      { cltemae: { CRazonSocial: { contains: search, mode: "insensitive" } } },
      {
        vendedor: { VNombre: { contains: search, mode: "insensitive" } },
      },
      ...(isNumber ? [{ DOGNro: searchNumber }] : []),
    ];
  }

  const [dispatchOrders, total] = await prisma.$transaction([
    prisma.dispatchOrderG.findMany({
      where,
      skip,
      take: limit,
      orderBy: { DOGFechaCreado: "desc" },
      include: {
        cltemae: true,
        vendedor: true,
        dispatchOrderU: {
          include: {
            invcaruni: true,
          },
          orderBy: [
            { invcaruni: { CKDescripcion: "asc" } },
            { DOULote: "asc" },
            { DOUId: "asc" },
          ],
        },
      },
    }),
    prisma.dispatchOrderG.count({ where }),
  ]);

  return { dispatchOrders, total };
};

/**
 * Obtiene una dispatch order por su secuencia en la organización
 * Resta las cantidades de devoluciones de los items originales para evitar duplicados
 */
export const getDispatchOrderBySecuencia = async (
  orgSecuencia: number,
  organizacionId: string,
) => {
  // 1. Obtener dispatch order con todos los items
  const dispatchOrder = await prisma.dispatchOrderG.findUnique({
    where: {
      DOGOrganizacionId_DOGOrgSecuencia: {
        DOGOrganizacionId: organizacionId,
        DOGOrgSecuencia: orgSecuencia,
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
      dispatchOrderU: {
        include: {
          tipoMovimiento: true,
          invcaruni: {
            include: {
              grupo: true,
              unidadDeMedida: true,
            },
          },
        },
        orderBy: [
          { invcaruni: { CKDescripcion: "asc" } },
          { DOULote: "asc" },
          { DOUId: "asc" },
        ],
      },
    },
  });

  if (!dispatchOrder) {
    throw new Error("Dispatch order not found");
  }

  // 3. Separar items originales (salida) de devoluciones (entrada)
  const itemsOriginales = dispatchOrder.dispatchOrderU.filter(
    (item) => item.tipoMovimiento && item.tipoMovimiento.TTipo === 2,
  );
  const itemsDevolucion = dispatchOrder.dispatchOrderU.filter(
    (item) =>
      item.tipoMovimiento &&
      item.tipoMovimiento.TProposito ===
        TipoPropositoMovkar.DISPATCH_ORDER_DEVOLUCION,
  );

  // 4. Agrupar devoluciones por producto+lote+documento para calcular cantidad devuelta
  const devolucionesPorItem = new Map<string, number>();
  for (const devolucion of itemsDevolucion) {
    if (devolucion.DOULote && devolucion.DOUNroDocumento) {
      const key = `${devolucion.DOUInvcaruniId}-${devolucion.DOULote}-${devolucion.DOUNroDocumento}`;
      const cantidadActual = devolucionesPorItem.get(key) || 0;
      devolucionesPorItem.set(
        key,
        cantidadActual + Number(devolucion.DOUCantidad),
      );
    }
  }

  // 5. Ajustar cantidades de items originales restando devoluciones
  const itemsAjustados = itemsOriginales.map((item) => {
    if (!item.DOULote || !item.DOUNroDocumento) {
      // Si no tiene lote o documento, retornar sin cambios
      return item;
    }

    const key = `${item.DOUInvcaruniId}-${item.DOULote}-${item.DOUNroDocumento}`;
    const cantidadDevuelta = devolucionesPorItem.get(key) || 0;
    const cantidadOriginal = Number(item.DOUCantidad);
    const cantidadNeta = cantidadOriginal - cantidadDevuelta;

    // Si la cantidad neta es 0 o negativa, retornar el item con cantidad 0
    if (cantidadNeta <= 0) {
      return {
        ...item,
        DOUCantidad: cantidadNeta,
        DOUVrBruto: 0,
        DOUVrNeto: 0,
      };
    }

    // Ajustar valores financieros proporcionalmente
    // Calcular el factor de proporción: cantidadNeta / cantidadOriginal
    const factorProporcion = cantidadNeta / cantidadOriginal;
    const vrBrutoAjustado = Number(item.DOUVrBruto) * factorProporcion;
    const vrNetoAjustado = Number(item.DOUVrNeto) * factorProporcion;

    return {
      ...item,
      DOUCantidad: cantidadNeta,
      DOUVrBruto: vrBrutoAjustado,
      DOUVrNeto: vrNetoAjustado,
    };
  });

  // 6. Retornar dispatch order con items ajustados (solo items originales con cantidades netas)
  // y items de devolución para mostrar en el frontend
  return {
    ...dispatchOrder,
    dispatchOrderU: itemsAjustados,
    dispatchOrderReturns: itemsDevolucion, // Return items for informational display
  };
};

// ===== FUNCIONES AUXILIARES PARA MOVKAR =====

/**
 * Obtiene el tipo de movimiento de salida configurado para facturas/dispatch orders
 */
const obtenerTipoMovimientoFactura = async (
  organizacionId: string,
  tx: Prisma.TransactionClient,
) => {
  // Try to find by purpose first
  let tipoMovimiento = await tx.tmovkar.findFirst({
    where: {
      TOrganizacionId: organizacionId,
      TProposito: TipoPropositoMovkar.DISPATCH_ORDER,
    },
  });

  if (!tipoMovimiento) {
    throw new Error(
      "No outbound movement type configured for invoices was found. Please configure a movement type with purpose DISPATCH_ORDER or with TFactura=true.",
    );
  }

  return tipoMovimiento;
};

/**
 * Obtiene el tipo de movimiento de salida configurado para facturas/dispatch orders
 */
const obtenerTipoMovimientoDispatchOrder = async (
  organizacionId: string,
  tx: Prisma.TransactionClient,
) => {
  // Try to find by purpose first
  let tipoMovimiento = await tx.tmovkar.findFirst({
    where: {
      TOrganizacionId: organizacionId,
      TProposito: TipoPropositoMovkar.DISPATCH_ORDER,
    },
    orderBy: {
      TOrgSecuencia: "asc",
    },
  });

  if (!tipoMovimiento) {
    throw new Error(
      "No outbound movement type configured for invoices/dispatch orders was found. Please configure a movement type with purpose DISPATCH_ORDER.",
    );
  }

  return tipoMovimiento;
};

/**
 * Obtiene el primer almacén de la organización
 */
const obtenerAlmacenParaFactura = async (
  organizacionId: string,
  tx: Prisma.TransactionClient,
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
    throw new Error(
      "No warehouse registered for the organization was found. Please register at least one warehouse.",
    );
  }

  return almacen;
};

/**
 * Calculates all order totals from items
 * Returns: { valorTotalBruto, totalDescuento, totalIVA, valorTotalNeto }
 *
 * IMPORTANT: This must match the exact calculation logic used when creating/updating items
 * The calculation matches the pattern used in addDispatchOrderItem (lines 1324-1342)
 */
function calculateOrderTotalsFromItems(
  items: Array<{
    DOUVrBruto: number | any; // Pre-calculated value with correct sign (negative for returns)
    DOUDescuento: number | any;
    DOUTieneImpuesto: boolean;
    invcaruni: { CKIva: number | any };
  }>,
): {
  valorTotalBruto: number;
  totalDescuento: number;
  totalIVA: number;
  valorTotalNeto: number;
} {
  let valorTotalBruto = 0;
  let totalDescuento = 0;
  let totalIVA = 0;

  for (const item of items) {
    // Use pre-calculated DOUVrBruto which already has correct sign
    // (positive for original items, negative for return items)
    const itemBruto = Number(item.DOUVrBruto);
    const descuento = Number(item.DOUDescuento);
    const ivaRate = Number(item.invcaruni.CKIva);

    valorTotalBruto += itemBruto;

    // Descuento = bruto × (descuento / 100)
    // For returns, itemBruto is negative, so itemDescuento will be negative too
    // This correctly "returns" the discount amount
    const itemDescuento = itemBruto * (descuento / 100);
    totalDescuento += itemDescuento;

    // IVA = (bruto - descuento) × (ivaRate / 100) if item has tax
    // For returns, subtotal is negative, so IVA will be negative too
    if (item.DOUTieneImpuesto && ivaRate > 0) {
      const subtotalAfterDiscount = itemBruto - itemDescuento;
      const itemIVA = subtotalAfterDiscount * (ivaRate / 100);
      totalIVA += itemIVA;
    }
  }

  // Neto = (bruto - descuento) + IVA
  const valorTotalNeto = valorTotalBruto - totalDescuento + totalIVA;

  return { valorTotalBruto, totalDescuento, totalIVA, valorTotalNeto };
}

/**
 * Obtiene el tipo de movimiento de entrada configurado para devoluciones
 * Busca por propósito DISPATCH_ORDER_DEVOLUCION primero, luego fallback a boolean flags
 */
const obtenerTipoMovimientoDevolucion = async (
  organizacionId: string,
  tx: Prisma.TransactionClient,
) => {
  // Try to find by purpose first
  let tipoMovimiento = await tx.tmovkar.findFirst({
    where: {
      TOrganizacionId: organizacionId,
      TProposito: TipoPropositoMovkar.DISPATCH_ORDER_DEVOLUCION,
    },
  });

  if (!tipoMovimiento) {
    throw new Error(
      "No inbound movement type configured for returns was found. " +
        "Please configure a movement type with purpose DISPATCH_ORDER_DEVOLUCION or with TTipo=1 (Inbound) and TAfecta=true.",
    );
  }

  return tipoMovimiento;
};

/**
 * Obtiene el tipo de movimiento de entrada configurado para anulacion
 * Busca por propósito ANULACION_DISPATCH_ORDER
 */
const obtenerTipoMovimientoAnulacion = async (
  organizacionId: string,
  tx: Prisma.TransactionClient,
) => {
  // Try to find by purpose first
  let tipoMovimiento = await tx.tmovkar.findFirst({
    where: {
      TOrganizacionId: organizacionId,
      TProposito: TipoPropositoMovkar.DISPATCH_ORDER_ANULACION,
    },
  });

  if (!tipoMovimiento) {
    throw new Error(
      "No movement type configured for dispatch order cancellation was found. " +
        "Please configure a movement type with purpose DISPATCH_ORDER_ANULACION.",
    );
  }

  return tipoMovimiento;
};

// ===== HELPER FUNCTIONS PARA RESERVAS =====

/**
 * Obtiene el KardexLoteId a partir del número de lote
 */
async function getKardexLoteIdByLoteNumber(
  lote: number,
  invcaruniId: number,
  almacenId: number,
  organizacionId: string,
  tx: Prisma.TransactionClient,
): Promise<number> {
  // 1. Buscar kardex
  const kardex = await tx.kardex.findFirst({
    where: {
      KOrganizacionId: organizacionId,
      KInvcaruniId: invcaruniId,
      KAlmacenId: almacenId,
    },
  });

  if (!kardex) {
    throw new Error("Kardex not found");
  }

  // 2. Buscar kardexLote por lote number
  const kardexLote = await tx.kardexLote.findFirst({
    where: {
      KLKardexId: kardex.KId,
      KLLote: lote,
      KLOrganizacionId: organizacionId,
    },
  });

  if (!kardexLote) {
    throw new Error(`KardexLote not found for lot ${lote}`);
  }

  return kardexLote.KLId;
}

/**
 * Obtiene o crea la configuración de reservas para una organización
 */
async function getOrCreateReservationConfig(
  organizacionId: string,
  tx: Prisma.TransactionClient,
) {
  let config = await tx.reservationConfig.findUnique({
    where: { RCOrganizacionId: organizacionId },
  });

  if (!config) {
    config = await tx.reservationConfig.create({
      data: {
        RCOrganizacionId: organizacionId,
        RCDiasExpiracion: 3,
        RCNotificarAntes: 1,
        RCAutoLiberarExpiradas: true,
        usuario: "system",
      },
    });
  }

  return config;
}

/**
 * Crea una reserva para un item de dispatch order
 * Si falla, lanza error para hacer rollback de la transacción
 */
async function createReservationForItem(
  dispatchOrderUId: number,
  invcaruniId: number,
  lote: number,
  cantidad: number,
  almacenId: number,
  organizacionId: string,
  usuario: string,
  tx: Prisma.TransactionClient,
) {
  // 1. Obtener kardexLoteId
  const kardexLoteId = await getKardexLoteIdByLoteNumber(
    lote,
    invcaruniId,
    almacenId,
    organizacionId,
    tx,
  );

  // 2. Obtener o crear config
  const config = await getOrCreateReservationConfig(organizacionId, tx);

  // 3. Validar stock disponible (considerando otras reservas)
  const kardexLote = await tx.kardexLote.findUnique({
    where: { KLId: kardexLoteId },
  });

  if (!kardexLote) {
    throw new Error("KardexLote not found");
  }

  const reservedQty = await getReservedQuantityByLote(
    kardexLoteId,
    organizacionId,
    tx,
    dispatchOrderUId, // Excluir reserva actual si existe
  );

  const existenciaDisponible = Number(kardexLote.KLExistenciaFin) - reservedQty;
  if (cantidad > existenciaDisponible) {
    throw new Error(
      `Insufficient available stock for reservation. Available: ${existenciaDisponible}, Requested: ${cantidad}`,
    );
  }

  // 4. Calcular fecha de expiración
  const fechaReserva = new Date();
  const fechaExpiracion = new Date(fechaReserva);
  fechaExpiracion.setDate(fechaExpiracion.getDate() + config.RCDiasExpiracion);

  // 5. Obtener siguiente secuencia
  const ultimoSecuencial = await tx.inventoryReservation.findFirst({
    where: { IROrganizacionId: organizacionId },
    orderBy: { IROrgSecuencia: "desc" },
  });
  const siguienteSecuencial = (ultimoSecuencial?.IROrgSecuencia || 0) + 1;

  // 6. Crear reserva
  await tx.inventoryReservation.create({
    data: {
      IROrganizacionId: organizacionId,
      IRDispatchOrderUId: dispatchOrderUId,
      IRInvcaruniId: invcaruniId,
      IRKardexLoteId: kardexLoteId,
      IRCantidadReservada: cantidad,
      IRFechaReserva: fechaReserva,
      IRFechaExpiracion: fechaExpiracion,
      IREstado: EstadoReserva.ACTIVE,
      IROrgSecuencia: siguienteSecuencial,
      usuario,
    },
  });

  // 7. Actualizar DOUReservado flag
  await tx.dispatchOrderU.update({
    where: { DOUId: dispatchOrderUId },
    data: { DOUReservado: true },
  });
}

// ===== VALIDACIÓN DE INVENTARIO =====

/**
 * Valida disponibilidad de stock para los items del dispatch order
 * Basado en COBOL lines 535-540
 */
export const validateStockAvailability = async (
  items: DispatchOrderItemDto[],
  organizacionId: string,
) => {
  const stockErrors: string[] = [];

  // TODO: fix many request
  for (const item of items) {
    const producto = await prisma.invcaruni.findFirst({
      where: {
        CKId: item.DOUInvcaruniId,
        CKOrganizacionId: organizacionId,
      },
    });

    if (!producto) {
      stockErrors.push(
        `Product with ID ${item.DOUInvcaruniId} not found in organization`,
      );
      continue;
    }

    // Obtener existencia desde Kardex (suma de todos los almacenes)
    const kardexRecords = await prisma.kardex.findMany({
      where: {
        KInvcaruniId: item.DOUInvcaruniId,
        KOrganizacionId: organizacionId,
      },
    });

    const existenciaTotal = kardexRecords.reduce(
      (sum, k) => sum + Number(k.KExistenciaFin),
      0,
    );

    // Validar stock disponible (excepto grupo 999, código 00009)
    if (producto.CKGrupoId !== 999 || producto.CKCodigo !== 9) {
      if (item.DOUCantidad > existenciaTotal) {
        stockErrors.push(
          `Insufficient stock for ${producto.CKDescripcion}. Available: ${existenciaTotal}, Requested: ${item.DOUCantidad}`,
        );
      }
    }
  }

  return {
    valid: stockErrors.length === 0,
    errors: stockErrors,
  };
};

// ===== CÁLCULOS DE TOTALES =====

/**
 * Calcula totales de dispatch order según lógica COBOL
 * Basado en COBOL lines 631-670
 */
export const calculateInvoiceTotals = async (
  tx: Prisma.TransactionClient,
  items: DispatchOrderItemDto[],
  organizacionId: string,
  isManual: boolean,
): Promise<CalculatedTotals> => {
  const calculatedItems = [];
  let valorTotalNeto = 0;
  let valorTotalBruto = 0;

  // Collect all unique product IDs
  const productIds = [...new Set(items.map((item) => item.DOUInvcaruniId))];

  // Fetch all products in a single query
  const productos = await tx.invcaruni.findMany({
    where: {
      CKId: { in: productIds },
      CKOrganizacionId: organizacionId,
    },
  });

  // Create a Map for O(1) product lookup
  const productosMap = new Map(productos.map((p) => [p.CKId, p]));

  for (const item of items) {
    // Look up product from the Map
    const producto = productosMap.get(item.DOUInvcaruniId);

    if (!producto) {
      throw new Error(`Product with ID ${item.DOUInvcaruniId} not found`);
    }

    // Always use DOUCantidad for both manual and automatic modes
    const cantidadProducto = item.DOUCantidad;

    if (cantidadProducto === 0) {
      throw new Error(
        `Quantity is required for product ${producto.CKDescripcion}`,
      );
    }

    // Validar descuento contra tope permitido (COBOL lines 563-569)
    if (Number(producto.CKPorcenMargenTopeDesc) > 0) {
      if (item.DOUDescuento > Number(producto.CKPorcenMargenTopeDesc)) {
        throw new Error(
          `Discount ${item.DOUDescuento}% exceeds maximum allowed ${producto.CKPorcenMargenTopeDesc}% for ${producto.CKDescripcion}`,
        );
      }
    }

    let subtotalBrutoItem = cantidadProducto * item.DOUVrUnitario;

    // Calcular descuento
    if (item.DOUDescuento > 0) {
      const valorDescuento = item.DOUVrUnitario * (item.DOUDescuento / 100);

      // Determinar precio según tipo de pago (COBOL lines 366-369)
      let precio = item.DOUVrUnitario - valorDescuento;
      subtotalBrutoItem = cantidadProducto * precio;
    }

    // Calcular precio sin IVA si el producto tiene IVA (COBOL lines 639-642)
    const productoTieneIva = Number(producto.CKIva) > 0;
    // Calcular IVA (COBOL lines 652-663)
    let valorIva = 0;
    if (productoTieneIva && item.DOUTieneImpuesto) {
      valorIva = subtotalBrutoItem * (Number(producto.CKIva) / 100);
    }

    // Total del item
    const totalBrutoItem = subtotalBrutoItem + valorIva;

    calculatedItems.push({
      productoId: item.DOUInvcaruniId,
      cantidad: cantidadProducto,
      precioNeto: item.DOUVrUnitario * cantidadProducto,
      precioBruto: totalBrutoItem,
      precioUnitario: item.DOUVrUnitario,
      descuento: item.DOUDescuento,
      tieneIva: item.DOUTieneImpuesto && productoTieneIva,
    });

    valorTotalNeto += item.DOUVrUnitario * cantidadProducto;
    valorTotalBruto += totalBrutoItem;
  }

  return {
    dispatchOrderU: calculatedItems,
    valorTotalNeto,
    valorTotalBruto,
  };
};

// ===== CREACIÓN Y ACTUALIZACIÓN =====

/**
 * Crea una nueva dispatch order en estado DRAFT
 */
export const createDispatchOrder = async (
  data: CrearDispatchOrderDto,
  organizacionId: string,
  usuario: string,
) => {
  // return prisma.$transaction(async (tx) => {
  //   // 1. Validar que el cliente existe
  //   const cliente = await tx.cltemae.findUnique({
  //     where: { CId: data.DOGClienteId },
  //   });
  //   if (!cliente || cliente.COrganizacionId !== organizacionId) {
  //     throw new Error("Customer not found or does not belong to organization");
  //   }
  //   // 2. Validar vendedor si se proporciona
  //   if (data.DOGVendedorId) {
  //     const vendedor = await tx.vendedor.findUnique({
  //       where: { VId: data.DOGVendedorId },
  //     });
  //     if (!vendedor || vendedor.VOrganizacionId !== organizacionId) {
  //       throw new Error("Vendor not found or does not belong to organization");
  //     }
  //   }
  //   // 3. Validar stock disponible
  //   const stockValidation = await validateStockAvailability(
  //     data.dispatchOrderU,
  //     organizacionId
  //   );
  //   if (!stockValidation.valid) {
  //     throw new Error(
  //       `Stock validation failed: ${stockValidation.errors.join(", ")}`
  //     );
  //   }
  //   // 4. Calcular totales
  //   const totals = await calculateInvoiceTotals(
  //     tx,
  //     data.dispatchOrderU,
  //     organizacionId,
  //     data.DOGModoSalida === "MANUAL"
  //   );
  //   // 5. Obtener siguiente número de dispatch order
  //   const siguienteNumero = await getSiguienteNumeroDispatchOrder(
  //     organizacionId
  //   );
  //   // 6. Calcular siguiente secuencia
  //   const ultimoSecuencial = await tx.dispatchOrderG.findFirst({
  //     where: { DOGOrganizacionId: organizacionId },
  //     orderBy: { DOGOrgSecuencia: "desc" },
  //   });
  //   const siguienteSecuencial = (ultimoSecuencial?.DOGOrgSecuencia || 0) + 1;
  //   // 7. Crear dispatch order header
  //   const dispatchOrder = await tx.dispatchOrderG.create({
  //     data: {
  //       DOGOrganizacionId: organizacionId,
  //       DOGNro: siguienteNumero,
  //       DOGOrgSecuencia: siguienteSecuencial,
  //       DOGClienteId: data.DOGClienteId,
  //       DOGVendedorId: data.DOGVendedorId || null,
  //       DOGPago: data.DOGPago,
  //       DOGTipo: data.DOGTipo,
  //       DOGZona: data.DOGZona,
  //       DOGValorTotalNeto: totals.valorTotalNeto,
  //       DOGValorTotalBruto: totals.valorTotalBruto,
  //       DOGAprobado: "",
  //       DOGDespachado: "",
  //       DOGFechaCreado: data.DOGFechaCreado,
  //       DOGTelefono1: data.DOGTelefono1,
  //       DOGTelefono2: data.DOGTelefono2 || null,
  //       DOGCorreo1: data.DOGCorreo1,
  //       DOGCorreo2: data.DOGCorreo2 || null,
  //       DOGDireccionEntrega: data.DOGDireccionEntrega,
  //       DOGCiudadId: data.DOGCiudadId,
  //       DOGCondicion1: data.DOGCondicion1 || null,
  //       DOGCondicion2: data.DOGCondicion2 || null,
  //       DOGCondicion3: data.DOGCondicion3 || null,
  //       DOGEstado: EstadoDispatchOrder.DRAFT,
  //       usuario,
  //     },
  //   });
  //   // 8. Crear dispatchOrderU de dispatch order (COBOL GRABAR-DETALLE lines 672-686)
  //   await tx.dispatchOrderU.createMany({
  //     data: totals.dispatchOrderU.map((calcItem, index) => {
  //       // Use index to get correct original item (order is preserved)
  //       const originalItem = data.dispatchOrderU[index];
  //       return {
  //         DOUNro: siguienteNumero,
  //         DOUOrganizacionId: organizacionId,
  //         DOUInvcaruniId: calcItem.productoId,
  //         DOUDispatchOrderGId: dispatchOrder.DOGId,
  //         DOUCantidad: calcItem.cantidad,
  //         DOUVrBruto: calcItem.precioBruto,
  //         DOUVrNeto: calcItem.precioNeto,
  //         DOUVrUnitario: calcItem.precioUnitario,
  //         DOUDescuento: calcItem.descuento,
  //         DOUTieneImpuesto: calcItem.tieneIva,
  //         DOUDetalle: "",
  //         DOUReservado: false,
  //         DOULote: originalItem?.DOULote,
  //         usuario,
  //       };
  //     }),
  //   });
  //   return {
  //     dispatchOrder,
  //     totals,
  //   };
  // });
};

/**
 * Actualiza una dispatch order en estado DRAFT
 */
export const updateDispatchOrder = async (
  id: number,
  data: ActualizarDispatchOrderDto,
  organizacionId: string,
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Buscar dispatch order
    const dispatchOrder = await tx.dispatchOrderG.findUnique({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: id,
        },
      },
    });

    if (!dispatchOrder) {
      throw new Error("Dispatch order not found");
    }

    // 2. Validar que esté en DRAFT
    if (dispatchOrder.DOGEstado !== EstadoDispatchOrder.DRAFT) {
      throw new Error("Can only update DRAFT dispatch orders");
    }

    const { ...updateHeaderData } = data;

    // 4. Actualizar header
    const dispatchOrderActualizada = await tx.dispatchOrderG.update({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: id,
        },
      },
      data: updateHeaderData,
      include: {
        cltemae: true,
        vendedor: true,
        dispatchOrderU: {
          include: {
            invcaruni: true,
          },
          orderBy: [
            { invcaruni: { CKDescripcion: "asc" } },
            { DOULote: "asc" },
            { DOUId: "asc" },
          ],
        },
      },
    });

    return dispatchOrderActualizada;
  });
};

/**
 * Emite una dispatch order (cambia estado a EMITTED y crea movimientos de inventario)
 * Basado en COBOL CRUZAFAI call line 778-781
 */
export const emitInvoice = async (
  sequence: number,
  organizacionId: string,
  data: EmitirDispatchOrderDto,
) => {
  const result = await prisma.$transaction(async (tx) => {
    // 1. Buscar dispatch order
    const dispatchOrder = await tx.dispatchOrderG.findUnique({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: sequence,
        },
      },
      include: {
        dispatchOrderU: {
          include: {
            invcaruni: true,
          },
          orderBy: [
            { invcaruni: { CKDescripcion: "asc" } },
            { DOULote: "asc" },
            { DOUId: "asc" },
          ],
        },
      },
    });

    if (!dispatchOrder) {
      throw new Error("Dispatch order not found");
    }

    // 2. Validar que esté en DRAFT
    if (dispatchOrder.DOGEstado !== EstadoDispatchOrder.DRAFT) {
      throw new Error("Dispatch order is already emitted");
    }

    const { dispatchOrderU, ...updateHeaderData } = data;

    if (
      !dispatchOrder.dispatchOrderU ||
      dispatchOrder.dispatchOrderU.length === 0
    ) {
      throw new Error("Dispatch order has no items");
    }

    if (
      dispatchOrder.dispatchOrderU.some(
        (item) => Number(item.DOUVrUnitario) === 0,
      )
    ) {
      throw new Error("Unit price cannot be 0");
    }

    // 3. Validar que todos los items tengan DOULote asignado
    for (const item of dispatchOrder.dispatchOrderU) {
      if (!item.DOULote) {
        throw new Error(
          `Item ${item.invcaruni.CKDescripcion} does not have a lot assigned. All items must have a lot before emitting.`,
        );
      }
    }

    // 4. Obtener datos necesarios para movimientos de inventario
    const fechaEmision = new Date();
    const tipoMovimientoFactura = await obtenerTipoMovimientoFactura(
      organizacionId,
      tx,
    );
    const almacen = await obtenerAlmacenParaFactura(organizacionId, tx);

    // 5. Cambiar estado a EMITTED y actualizar fecha de emisión
    const dispatchOrderEmitida = await tx.dispatchOrderG.update({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: sequence,
        },
      },
      data: {
        ...updateHeaderData,
        DOGEstado: EstadoDispatchOrder.EMITTED,
        DOGFechaEmision: fechaEmision,
      },
      include: {
        dispatchOrderU: {
          include: {
            invcaruni: true,
          },
          orderBy: [
            { invcaruni: { CKDescripcion: "asc" } },
            { DOULote: "asc" },
            { DOUId: "asc" },
          ],
        },
      },
    });

    // 6. Crear movimientos de inventario (Movkar) para cada item
    // Como cada item ya tiene DOULote asignado, siempre se trata como modo manual
    for (const item of dispatchOrderEmitida.dispatchOrderU) {
      // Validar que el item tenga DOULote
      if (!item.DOULote) {
        throw new Error(
          `Item ${item.invcaruni.CKDescripcion} does not have a lot assigned`,
        );
      }

      // Calcular MVImpuesto: solo si DOUTieneImpuesto es true, usar CKIva del producto
      const mvImpuesto = item.DOUTieneImpuesto
        ? Number(item.invcaruni.CKIva)
        : 0;

      // Validar stock del lote específico
      const kardex = await tx.kardex.findFirst({
        where: {
          KOrganizacionId: organizacionId,
          KInvcaruniId: item.DOUInvcaruniId,
          KAlmacenId: almacen.ALId,
        },
      });

      if (!kardex) {
        throw new Error(
          `No kardex found for product ${item.invcaruni.CKDescripcion}`,
        );
      }

      // Validar que el lote existe y tiene suficiente stock
      const kardexLote = await tx.kardexLote.findFirst({
        where: {
          KLKardexId: kardex.KId,
          KLLote: item.DOULote,
          KLNroDocumento: item.DOUNroDocumento,
          KLOrganizacionId: organizacionId,
        },
      });

      if (!kardexLote) {
        throw new Error(
          `Lot ${item.DOULote} (Doc: ${item.DOUNroDocumento}) not found for product ${item.invcaruni.CKDescripcion}`,
        );
      }

      // Calculate available stock considering reservations
      // Exclude reservations from this dispatch order since they will be consumed upon emission
      const reservedQty = await getReservedQuantityByLote(
        kardexLote.KLId,
        organizacionId,
        tx,
        dispatchOrder.DOGId, // excludeDispatchOrderGId - exclude all reservations from this dispatch order
      );
      const existenciaDisponible =
        Number(kardexLote.KLExistenciaFin) - reservedQty;
      if (Number(item.DOUCantidad) > existenciaDisponible) {
        throw new Error(
          `Insufficient stock in lot ${item.DOULote} for product ${item.invcaruni.CKDescripcion}. Available: ${existenciaDisponible}, Requested: ${item.DOUCantidad}`,
        );
      }

      const costoPromedio = await obtenerCostoPromedioProducto(
        tx,
        organizacionId,
        item.DOUInvcaruniId,
        almacen.ALId,
      );

      try {
        // Crear movimiento en modo manual usando el lote del item
        await crearMovimientoConTx(
          tx,
          {
            MVTipoMovimientoId: tipoMovimientoFactura.TId,
            MVCantidad: Number(item.DOUCantidad),
            MVClienteId: dispatchOrderEmitida.DOGClienteId,
            MVProveedorId: null,
            MVNroDocumento: dispatchOrderEmitida.DOGNro.toString(),
            MVFecha: fechaEmision,
            MVPedido: 0,
            MVCostoPrecio: Number(item.DOUVrUnitario),
            MVCostoSalida: costoPromedio.costoPromedio,
            MVDescuento: Number(item.DOUDescuento),
            MVImpuesto: mvImpuesto,
            MVEsCostoTemporalCero: false,
            modoSalida: "manual", // Siempre manual porque cada item ya tiene su lote
            lotesManual: [
              {
                lote: item.DOULote,
                nroDocumento: item.DOUNroDocumento,
                cantidad: Number(item.DOUCantidad),
              },
            ],
            // kardexLoteId: 1, // Valor dummy requerido por el validador
            invcaruniId: item.DOUInvcaruniId,
            almacenId: almacen.ALId,
            organizacionId: organizacionId,
            ciudadId: dispatchOrderEmitida.DOGCiudadId,
          },
          dispatchOrderEmitida.usuario,
          false,
        );
      } catch (error: any) {
        // Si falla por stock insuficiente u otro error, hacer rollback
        throw new Error(
          `Error creating inventory movement for product ${item.invcaruni.CKDescripcion}: ${error.message}`,
        );
      }
    }

    // Consume all reservations for this dispatch order
    await consumeReservationsForDispatchOrder(
      dispatchOrder.DOGId,
      organizacionId,
      tx,
    );

    // Create outbox event for async processing (PDF, S3, Email)
    await tx.outboxEvent.create({
      data: {
        organizacionId: organizacionId,
        eventType: "DISPATCH_ORDER_EMITTED",
        aggregateType: "DISPATCH_ORDER",
        aggregateId: dispatchOrderEmitida.DOGId,
        payload: {
          secuencia: dispatchOrderEmitida.DOGOrgSecuencia,
          nro: dispatchOrderEmitida.DOGNro,
          usuario: dispatchOrderEmitida.usuario,
          organizacionId: organizacionId,
        },
        status: "PENDING",
        maxAttempts: 3,
      },
    });

    return dispatchOrderEmitida;
  });

  return result;
};

/**
 * Despacha una dispatch order (EMITTED -> DISPATCHED)
 * Sube documentos firmados y cambia el estado
 */
export const dispatchOrder = async (
  sequence: number,
  files: Express.Multer.File[],
  organizacionId: string,
  usuario: string,
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Buscar dispatch order
    const dispatchOrder = await tx.dispatchOrderG.findUnique({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: sequence,
        },
      },
    });

    if (!dispatchOrder) {
      throw new Error("Dispatch order not found");
    }

    // 2. Validar que esté en EMITTED
    if (dispatchOrder.DOGEstado !== EstadoDispatchOrder.EMITTED) {
      throw new Error(
        `Cannot dispatch order in ${dispatchOrder.DOGEstado} state. Order must be EMITTED.`,
      );
    }

    // 3. Validar que haya al menos un documento
    if (!files || files.length === 0) {
      throw new Error("At least one document is required to dispatch");
    }

    // 4. Subir documentos a S3 y guardar metadata
    // Note: This happens outside the transaction since S3 operations are not transactional
    // If S3 upload fails, the transaction will rollback
    const uploadedDocuments = await uploadDocument(
      files,
      DocumentType.DISPATCH_ORDER,
      dispatchOrder.DOGId,
      organizacionId,
      usuario,
    );

    // 5. Cambiar estado a DISPATCHED y actualizar fecha de despacho
    const fechaDespacho = new Date();
    const dispatchOrderDespachada = await tx.dispatchOrderG.update({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: sequence,
        },
      },
      data: {
        DOGEstado: EstadoDispatchOrder.DISPATCHED,
        DOGFechaDespacho: fechaDespacho,
      },
      include: {
        cltemae: true,
        vendedor: true,
        dispatchOrderU: {
          include: {
            invcaruni: true,
          },
          orderBy: [
            { invcaruni: { CKDescripcion: "asc" } },
            { DOULote: "asc" },
            { DOUId: "asc" },
          ],
        },
      },
    });

    return {
      dispatchOrder: dispatchOrderDespachada,
      documents: uploadedDocuments,
    };
  });
};

// ===== NUEVAS FUNCIONES PARA PERSISTENCIA EN TIEMPO REAL =====

/**
 * Crea solo el encabezado (header) de una dispatch order en estado DRAFT
 */
export const createDispatchOrderHeader = async (
  data: Omit<CrearDispatchOrderDto, "dispatchOrderU">,
  organizacionId: string,
  usuario: string,
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Validar que el cliente existe
    const cliente = await tx.cltemae.findUnique({
      where: { CId: data.DOGClienteId },
    });
    if (!cliente || cliente.COrganizacionId !== organizacionId) {
      throw new Error("Customer not found or does not belong to organization");
    }

    // 2. Validar vendedor si se proporciona
    if (data.DOGVendedorId) {
      const vendedor = await tx.vendedor.findUnique({
        where: { VId: data.DOGVendedorId },
      });
      if (!vendedor || vendedor.VOrganizacionId !== organizacionId) {
        throw new Error("Vendor not found or does not belong to organization");
      }
    }

    // 4. Calcular siguiente secuencia
    const ultimoSecuencial = await tx.dispatchOrderG.findFirst({
      where: { DOGOrganizacionId: organizacionId },
      orderBy: { DOGOrgSecuencia: "desc" },
    });
    const siguienteSecuencial = (ultimoSecuencial?.DOGOrgSecuencia || 0) + 1;

    // 5. Crear dispatch order header
    const dispatchOrder = await tx.dispatchOrderG.create({
      data: {
        DOGOrganizacionId: organizacionId,
        DOGNro: siguienteSecuencial,
        DOGOrgSecuencia: siguienteSecuencial,
        DOGClienteId: data.DOGClienteId,
        DOGVendedorId: data.DOGVendedorId,
        DOGPurchaseOrder: data.DOGPurchaseOrder,
        DOGPago: data.DOGPago,
        DOGTipo: data.DOGTipo,
        DOGZona: data.DOGZona,
        DOGValorTotalNeto: 0,
        DOGValorTotalBruto: 0,
        DOGTotalDescuento: 0,
        DOGTotalIVA: 0,
        DOGAprobado: "",
        DOGDespachado: "",
        DOGFechaCreado: data.DOGFechaCreado,
        DOGTelefono1: data.DOGTelefono1,
        DOGTelefono2: data.DOGTelefono2 || null,
        DOGCorreo1: data.DOGCorreo1,
        DOGCorreo2: data.DOGCorreo2 || null,
        DOGDireccionEntrega: data.DOGDireccionEntrega,
        DOGCiudadId: data.DOGCiudadId,
        DOGCondicion1: data.DOGCondicion1 || null,
        DOGCondicion2: data.DOGCondicion2 || null,
        DOGCondicion3: data.DOGCondicion3 || null,
        DOGEstado: EstadoDispatchOrder.DRAFT,
        usuario,
      },
      include: {
        cltemae: true,
        vendedor: true,
        dispatchOrderU: true,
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
    });

    return dispatchOrder;
  });
};

/**
 * Agrega un item a una dispatch order existente
 * Auto mode: usa FIFO para determinar lotes y puede crear múltiples DispatchOrderU
 * Manual mode: valida lote específico y crea un solo DispatchOrderU
 */
export const addDispatchOrderItem = async (
  dispatchOrderId: number,
  item: {
    DOUInvcaruniId: number;
    DOUCantidad: number;
    DOUVrUnitario: number;
    DOUDescuento: number;
    DOUTieneImpuesto: boolean;
    DOULote?: number; // Solo para modo manual
    DOUNroDocumento?: string;
    DOUReservar?: boolean; // Checkbox para reservar
  },
  modoSalida: "MANUAL" | "AUTOMATICO",
  organizacionId: string,
  usuario: string,
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Validar que la dispatch order existe y está en DRAFT
    const dispatchOrder = await tx.dispatchOrderG.findUnique({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: dispatchOrderId,
        },
      },
      include: {
        dispatchOrderU: true,
      },
    });

    if (!dispatchOrder) {
      throw new Error("Dispatch order not found");
    }

    if (dispatchOrder.DOGEstado !== EstadoDispatchOrder.DRAFT) {
      throw new Error("Can only add items to DRAFT dispatch orders");
    }

    // 2. Validar que el producto existe
    const producto = await tx.invcaruni.findFirst({
      where: {
        CKId: item.DOUInvcaruniId,
        CKOrganizacionId: organizacionId,
      },
    });

    if (!producto) {
      throw new Error("Product not found");
    }

    // 3. Obtener almacén (necesario para validar lotes)
    const almacen = await obtenerAlmacenParaFactura(organizacionId, tx);

    // Obtener tipo de movimiento de dispatch order
    const tipoMovimiento = await obtenerTipoMovimientoDispatchOrder(
      organizacionId,
      tx,
    );

    // 4. Procesar según modo
    let itemsACrear: Array<{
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
      DOUNroDocumento: string;
      DOUModoSalida: "MANUAL" | "AUTOMATICO";
      usuario: string;
    }> = [];

    if (modoSalida === "AUTOMATICO") {
      // Modo automático: usar FIFO para determinar lotes
      const distribucionLotes = await obtenerLotesParaSalida(
        tx,
        organizacionId,
        item.DOUInvcaruniId,
        almacen.ALId,
        item.DOUCantidad,
        dispatchOrder.dispatchOrderU
          .filter((item) => item.DOULote && item.DOUNroDocumento)
          .map((item) => ({
            lote: item.DOULote!,
            nroDocumento: item.DOUNroDocumento!,
          })),
      );

      // Calcular valores financieros
      const productoTieneIva = Number(producto.CKIva) > 0;
      const precioUnitario = item.DOUVrUnitario;
      const descuento = item.DOUDescuento;

      // Crear un DispatchOrderU por cada lote usado
      for (const { lote, nroDocumento, cantidad } of distribucionLotes) {
        // Calcular net price (before discount and tax)
        const precioBruto = cantidad * precioUnitario;

        // Calculate subtotal with discount applied
        let subtotalNeto = precioBruto;
        if (descuento > 0) {
          const valorDescuento = precioUnitario * (descuento / 100);
          const precioConDescuento = precioUnitario - valorDescuento;
          subtotalNeto = cantidad * precioConDescuento;
        }

        // Calculate IVA if applicable
        let valorIva = 0;
        if (productoTieneIva && item.DOUTieneImpuesto) {
          valorIva = subtotalNeto * (Number(producto.CKIva) / 100);
        }

        // Calculate total price (with tax)
        const precioNeto = subtotalNeto + valorIva;

        itemsACrear.push({
          DOUNro: dispatchOrder.DOGNro,
          DOUOrganizacionId: organizacionId,
          DOUInvcaruniId: item.DOUInvcaruniId,
          DOUDispatchOrderGId: dispatchOrder.DOGId,
          DOUTipoMovimientoId: tipoMovimiento.TId,
          DOUCantidad: cantidad,
          DOUVrBruto: precioBruto,
          DOUVrNeto: precioNeto,
          DOUVrUnitario: precioUnitario,
          DOUDescuento: descuento,
          DOUTieneImpuesto: item.DOUTieneImpuesto,
          DOUDetalle: "",
          DOUReservado: false,
          DOULote: lote,
          DOUNroDocumento: nroDocumento || "", // Default to empty string if not provided
          DOUModoSalida: modoSalida,
          usuario,
        });
      }
    } else {
      // Modo manual: validar lote específico
      if (!item.DOULote || !item.DOUNroDocumento) {
        throw new Error("Lot and document number are required for manual mode");
      }

      // Check for duplicate product+lot+document combination in this dispatch order
      const existingDuplicateItem = await tx.dispatchOrderU.findFirst({
        where: {
          DOUNro: dispatchOrder.DOGNro,
          DOUOrganizacionId: organizacionId,
          DOUInvcaruniId: item.DOUInvcaruniId,
          DOULote: item.DOULote,
          DOUNroDocumento: item.DOUNroDocumento,
        },
      });

      if (existingDuplicateItem) {
        throw new Error(
          `This product with lot ${item.DOULote} (Doc: ${item.DOUNroDocumento}) is already used in this order. Please select a different lot.`,
        );
      }

      // Validar que el lote tiene suficiente stock
      const kardex = await tx.kardex.findFirst({
        where: {
          KOrganizacionId: organizacionId,
          KInvcaruniId: item.DOUInvcaruniId,
          KAlmacenId: almacen.ALId,
        },
      });

      if (!kardex) {
        throw new Error("No kardex found for this product");
      }

      const kardexLote = await tx.kardexLote.findFirst({
        where: {
          KLKardexId: kardex.KId,
          KLLote: item.DOULote,
          KLNroDocumento: item.DOUNroDocumento,
          KLOrganizacionId: organizacionId,
        },
      });

      if (!kardexLote) {
        throw new Error(
          `Lot ${item.DOULote} (Doc: ${item.DOUNroDocumento}) not found for product ${producto.CKDescripcion}`,
        );
      }

      // Calculate available stock considering reservations
      const reservedQty = await getReservedQuantityByLote(
        kardexLote.KLId,
        organizacionId,
        tx,
      );
      const existenciaDisponible =
        Number(kardexLote.KLExistenciaFin) - reservedQty;
      if (item.DOUCantidad > existenciaDisponible) {
        throw new Error(
          `Insufficient stock in lot ${item.DOULote}. Available: ${existenciaDisponible}, Requested: ${item.DOUCantidad}`,
        );
      }

      // Calcular valores financieros
      const productoTieneIva = Number(producto.CKIva) > 0;
      const precioUnitario = item.DOUVrUnitario;
      const descuento = item.DOUDescuento;

      // Calcular net price (before discount and tax)
      const precioBruto = item.DOUCantidad * precioUnitario;

      // Calculate subtotal with discount applied
      let subtotalNeto = precioBruto;
      if (descuento > 0) {
        const valorDescuento = precioUnitario * (descuento / 100);
        const precioConDescuento = precioUnitario - valorDescuento;
        subtotalNeto = item.DOUCantidad * precioConDescuento;
      }

      // Calculate IVA if applicable
      let valorIva = 0;
      if (productoTieneIva && item.DOUTieneImpuesto) {
        valorIva = subtotalNeto * (Number(producto.CKIva) / 100);
      }

      // Calculate total price (with tax)
      const precioNeto = subtotalNeto + valorIva;

      itemsACrear.push({
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: organizacionId,
        DOUInvcaruniId: item.DOUInvcaruniId,
        DOUDispatchOrderGId: dispatchOrder.DOGId,
        DOUTipoMovimientoId: tipoMovimiento.TId,
        DOUCantidad: item.DOUCantidad,
        DOUVrBruto: precioBruto,
        DOUVrNeto: precioNeto,
        DOUVrUnitario: precioUnitario,
        DOUDescuento: descuento,
        DOUTieneImpuesto: item.DOUTieneImpuesto,
        DOUDetalle: "",
        DOUReservado: false,
        DOULote: item.DOULote,
        DOUNroDocumento: item.DOUNroDocumento,
        DOUModoSalida: modoSalida,
        usuario,
      });
    }

    // 5. Crear los items usando createMany para insertar en bloque
    await tx.dispatchOrderU.createMany({
      data: itemsACrear,
    });

    // 6. Crear reservas si DOUReservar === true
    // if (item.DOUReservar === true) {
    //   // Obtener items recién creados
    //   const itemsCreados = await tx.dispatchOrderU.findMany({
    //     where: {
    //       DOUNro: dispatchOrder.DOGNro,
    //       DOUOrganizacionId: organizacionId,
    //       DOUInvcaruniId: item.DOUInvcaruniId,
    //     },
    //     orderBy: { DOUId: "asc" }, // El primero es el original
    //   });

    //   if (modoSalida === "MANUAL") {
    //     // Solo hay un item, crear reserva
    //     const itemCreado = itemsCreados[0];
    //     if (itemCreado.DOULote) {
    //       await createReservationForItem(
    //         itemCreado.DOUId,
    //         itemCreado.DOUInvcaruniId,
    //         itemCreado.DOULote,
    //         itemCreado.DOUCantidad,
    //         almacen.ALId,
    //         organizacionId,
    //         usuario,
    //         tx
    //       );
    //     }
    //   } else {
    //     // Modo AUTOMATICO: solo el primer item (original) tiene reserva
    //     const itemOriginal = itemsCreados[0];
    //     if (itemOriginal.DOULote) {
    //       await createReservationForItem(
    //         itemOriginal.DOUId,
    //         itemOriginal.DOUInvcaruniId,
    //         itemOriginal.DOULote,
    //         itemOriginal.DOUCantidad,
    //         almacen.ALId,
    //         organizacionId,
    //         usuario,
    //         tx
    //       );
    //     }
    //   }
    // }

    // 7. Recalcular totales del header
    const todosLosItems = await tx.dispatchOrderU.findMany({
      where: {
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: organizacionId,
      },
      include: {
        invcaruni: true,
      },
      orderBy: [
        { invcaruni: { CKDescripcion: "asc" } },
        { DOULote: "asc" },
        { DOUId: "asc" },
      ],
    });

    const totals = calculateOrderTotalsFromItems(todosLosItems);

    await tx.dispatchOrderG.update({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: dispatchOrderId,
        },
      },
      data: {
        DOGValorTotalBruto: totals.valorTotalBruto,
        DOGTotalDescuento: totals.totalDescuento,
        DOGTotalIVA: totals.totalIVA,
        DOGValorTotalNeto: totals.valorTotalNeto,
      },
    });

    return todosLosItems;
  });
};

/**
 * Actualiza un item existente
 * Puede actualizar: cantidad, precio, descuento, impuesto, lote (manual), detalle
 * Si es modo automático y cambia la cantidad, puede dividirse en múltiples items
 */
export const updateDispatchOrderItem = async (
  dispatchOrderId: number,
  itemId: number,
  updateData: {
    DOUCantidad?: number;
    DOUVrUnitario?: number;
    DOUDescuento?: number;
    DOUTieneImpuesto?: boolean;
    DOULote?: number;
    DOUNroDocumento?: string;
    DOUDetalle?: string;
    DOUReservar?: boolean;
  },
  organizacionId: string,
  usuario: string,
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
      throw new Error("Dispatch order not found");
    }

    if (dispatchOrder.DOGEstado !== EstadoDispatchOrder.DRAFT) {
      throw new Error("Can only update items in DRAFT dispatch orders");
    }

    // 2. Obtener item actual
    const itemActual = await tx.dispatchOrderU.findUnique({
      where: {
        DOUId: itemId,
      },
      include: {
        invcaruni: true,
      },
    });

    if (!itemActual) {
      throw new Error("Item not found");
    }

    if (
      itemActual.DOUNro !== dispatchOrder.DOGNro ||
      itemActual.DOUOrganizacionId !== organizacionId
    ) {
      throw new Error("Item does not belong to this dispatch order");
    }

    const modoSalida = itemActual.DOUModoSalida;

    // 2.5. Verificar reservas activas del item
    const reservasActivas = await tx.inventoryReservation.findMany({
      where: {
        IRDispatchOrderUId: itemId,
        IREstado: EstadoReserva.ACTIVE,
      },
    });
    const tieneReserva = reservasActivas.length > 0;

    // Si el usuario envía explícitamente DOUReservar, usar ese valor
    // Si no envía nada (undefined), mantener el estado actual del item
    const quiereReservar =
      updateData.DOUReservar !== undefined
        ? updateData.DOUReservar
        : itemActual.DOUReservado;

    // 3. Determinar valores finales (usar nuevos valores o mantener actuales)
    const nuevaCantidad =
      updateData.DOUCantidad ?? Number(itemActual.DOUCantidad);
    const nuevoPrecioUnitario =
      updateData.DOUVrUnitario ?? Number(itemActual.DOUVrUnitario);
    const nuevoDescuento =
      updateData.DOUDescuento ?? Number(itemActual.DOUDescuento);
    const nuevoTieneImpuesto =
      updateData.DOUTieneImpuesto ?? itemActual.DOUTieneImpuesto;
    const nuevoLote = itemActual.DOULote;
    const nuevoDetalle = updateData.DOUDetalle ?? itemActual.DOUDetalle;

    // 4. Validar descuento contra tope permitido del producto
    if (updateData.DOUDescuento !== undefined) {
      const producto = itemActual.invcaruni;
      if (Number(producto.CKPorcenMargenTopeDesc) > 0) {
        if (nuevoDescuento > Number(producto.CKPorcenMargenTopeDesc)) {
          throw new Error(
            `Discount ${nuevoDescuento}% exceeds maximum allowed ${producto.CKPorcenMargenTopeDesc}% for ${producto.CKDescripcion}`,
          );
        }
      }
    }

    // 5. Obtener almacén
    const almacen = await obtenerAlmacenParaFactura(organizacionId, tx);

    // 5.5. Check for price warning if unit price is being updated
    const warnings: Array<{ field: string; message: string; type: string }> =
      [];
    if (updateData.DOUVrUnitario !== undefined) {
      const costoPromedioData = await obtenerCostoPromedioProducto(
        tx,
        organizacionId,
        itemActual.DOUInvcaruniId,
        almacen.ALId,
      );
      const costoPromedio = costoPromedioData.costoPromedio;

      // Only show warning if average cost is greater than 0 and price is below cost
      if (costoPromedio > 0 && nuevoPrecioUnitario < costoPromedio) {
        warnings.push({
          field: "DOUVrUnitario",
          message: "Unit price is less than average cost",
          type: "price_below_cost",
        });
      }
    }

    // Obtener tipo de movimiento de dispatch order
    const tipoMovimiento = await obtenerTipoMovimientoDispatchOrder(
      organizacionId,
      tx,
    );

    // 6. Manejar validación de lotes según modo
    if (modoSalida === "AUTOMATICO") {
      // Modo automático: si cambió la cantidad, recalcular FIFO
      if (updateData.DOUCantidad !== undefined) {
        // 1. Obtener distribución FIFO para la nueva cantidad total
        const distribucionLotes = await obtenerLotesParaSalida(
          tx,
          organizacionId,
          itemActual.DOUInvcaruniId,
          almacen.ALId,
          nuevaCantidad,
        );

        // 2. Buscar el lote original del item en la distribución
        const loteOriginal = itemActual.DOULote;
        const nroDocumentoOriginal = itemActual.DOUNroDocumento;
        if (!loteOriginal || !nroDocumentoOriginal) {
          throw new Error(
            "Item does not have a lot and document number assigned",
          );
        }

        const distribucionLoteOriginal = distribucionLotes.find(
          (d) =>
            d.lote === loteOriginal && d.nroDocumento === nroDocumentoOriginal,
        );

        // 3. Si el lote original no está en la distribución, lanzar error
        if (!distribucionLoteOriginal) {
          throw new Error(
            `Lot ${loteOriginal} (Doc: ${nroDocumentoOriginal}) no longer has available stock. Please remove the item and add a new one.`,
          );
        }

        // 4. Separar la distribución: lote original vs lotes adicionales
        const lotesAdicionales = distribucionLotes.filter(
          (d) =>
            d.lote !== loteOriginal || d.nroDocumento !== nroDocumentoOriginal,
        );

        // 5. Calcular valores financieros para el item original
        const productoTieneIva = Number(itemActual.invcaruni.CKIva) > 0;
        const cantidadItemOriginal = distribucionLoteOriginal.cantidad;

        // VrBruto = valor antes de descuento (cantidad × precio unitario)
        const valorBrutoOriginal = cantidadItemOriginal * nuevoPrecioUnitario;
        // VrNeto = valor después de descuento + IVA
        let subtotalConDescuento = valorBrutoOriginal;
        if (nuevoDescuento > 0) {
          const valorDescuento = nuevoPrecioUnitario * (nuevoDescuento / 100);
          const precioConDescuento = nuevoPrecioUnitario - valorDescuento;
          subtotalConDescuento = cantidadItemOriginal * precioConDescuento;
        }
        let valorIvaOriginal = 0;
        if (productoTieneIva && nuevoTieneImpuesto) {
          valorIvaOriginal =
            subtotalConDescuento * (Number(itemActual.invcaruni.CKIva) / 100);
        }
        const valorNetoOriginal = subtotalConDescuento + valorIvaOriginal;

        // 6. ACTUALIZAR el item original (NO eliminarlo)
        const itemActualizado = await tx.dispatchOrderU.update({
          where: { DOUId: itemId },
          data: {
            DOUCantidad: cantidadItemOriginal,
            DOUVrUnitario: nuevoPrecioUnitario,
            DOUDescuento: nuevoDescuento,
            DOUTieneImpuesto: nuevoTieneImpuesto,
            DOUDetalle: nuevoDetalle,
            DOUVrBruto: valorBrutoOriginal,
            DOUVrNeto: valorNetoOriginal,
            // Mantiene DOULote, DOUModoSalida, DOUReservado
          },
          include: { invcaruni: true },
        });

        // 7. CREAR items adicionales (si hay más lotes en la distribución)
        if (lotesAdicionales.length > 0) {
          const itemsAdicionalesData = lotesAdicionales.map(
            ({ lote, nroDocumento, cantidad }) => {
              // VrBruto = valor antes de descuento (cantidad × precio unitario)
              const valorBruto = cantidad * nuevoPrecioUnitario;
              // VrNeto = valor después de descuento + IVA
              let subtotalConDescuento = valorBruto;
              if (nuevoDescuento > 0) {
                const valorDescuento =
                  nuevoPrecioUnitario * (nuevoDescuento / 100);
                const precioConDescuento = nuevoPrecioUnitario - valorDescuento;
                subtotalConDescuento = cantidad * precioConDescuento;
              }
              let valorIva = 0;
              if (productoTieneIva && nuevoTieneImpuesto) {
                valorIva =
                  subtotalConDescuento *
                  (Number(itemActual.invcaruni.CKIva) / 100);
              }
              const valorNeto = subtotalConDescuento + valorIva;

              return {
                DOUNro: dispatchOrder.DOGNro,
                DOUOrganizacionId: organizacionId,
                DOUInvcaruniId: itemActual.DOUInvcaruniId,
                DOUDispatchOrderGId: itemActual.DOUDispatchOrderGId,
                DOUCantidad: cantidad,
                DOUVrBruto: valorBruto,
                DOUVrNeto: valorNeto,
                DOUVrUnitario: nuevoPrecioUnitario,
                DOUDescuento: nuevoDescuento,
                DOUTieneImpuesto: nuevoTieneImpuesto,
                DOUDetalle: nuevoDetalle,
                DOUReservado: false, // Items adicionales nunca tienen reserva
                DOULote: lote,
                DOUNroDocumento: nroDocumento || "", // Default to empty string if not provided
                DOUModoSalida: "MANUAL" as const, // Items adicionales son MANUAL
                DOUTipoMovimientoId: tipoMovimiento.TId,
                usuario,
              };
            },
          );

          await tx.dispatchOrderU.createMany({
            data: itemsAdicionalesData,
          });
        }

        // 8. MANEJAR RESERVA del item original
        if (quiereReservar) {
          if (tieneReserva) {
            // Actualizar cantidad de la reserva existente
            const reserva = reservasActivas[0];
            await tx.inventoryReservation.update({
              where: { IRId: reserva.IRId },
              data: {
                IRCantidadReservada: cantidadItemOriginal,
                usuario: usuario,
              },
            });
          } else {
            // Crear nueva reserva
            await createReservationForItem(
              itemId,
              itemActual.DOUInvcaruniId,
              loteOriginal,
              cantidadItemOriginal,
              almacen.ALId,
              organizacionId,
              usuario,
              tx,
            );
          }
        } else if (!quiereReservar && tieneReserva) {
          // Liberar reserva existente
          for (const reserva of reservasActivas) {
            await tx.inventoryReservation.update({
              where: { IRId: reserva.IRId },
              data: {
                IREstado: EstadoReserva.RELEASED,
                IRFechaLiberacion: new Date(),
                IRMotivo: "Reservation deactivated by user",
              },
            });
          }
          await tx.dispatchOrderU.update({
            where: { DOUId: itemId },
            data: { DOUReservado: false },
          });
        }

        // 9. Obtener todos los items y recalcular totales
        const todosLosItems = await tx.dispatchOrderU.findMany({
          where: {
            DOUNro: dispatchOrder.DOGNro,
            DOUOrganizacionId: organizacionId,
          },
          include: { invcaruni: true },
          orderBy: [
            { invcaruni: { CKDescripcion: "asc" } },
            { DOULote: "asc" },
            { DOUId: "asc" },
          ],
        });

        const totals = calculateOrderTotalsFromItems(todosLosItems);

        await tx.dispatchOrderG.update({
          where: {
            DOGOrganizacionId_DOGOrgSecuencia: {
              DOGOrganizacionId: organizacionId,
              DOGOrgSecuencia: dispatchOrderId,
            },
          },
          data: {
            DOGValorTotalBruto: totals.valorTotalBruto,
            DOGTotalDescuento: totals.totalDescuento,
            DOGTotalIVA: totals.totalIVA,
            DOGValorTotalNeto: totals.valorTotalNeto,
          },
        });

        // Retornar el item actualizado y los adicionales creados
        const itemsResultado = todosLosItems.filter(
          (item) =>
            item.DOUId === itemId ||
            (item.DOUInvcaruniId === itemActual.DOUInvcaruniId &&
              lotesAdicionales.some(
                (l) =>
                  l.lote === item.DOULote &&
                  l.nroDocumento === item.DOUNroDocumento,
              )),
        );

        return {
          items: itemsResultado,
          warnings: warnings.length > 0 ? warnings : undefined,
        };
      } else {
        // No cambió cantidad, solo actualizar otros campos
        const productoTieneIva = Number(itemActual.invcaruni.CKIva) > 0;
        const cantidadActual = Number(itemActual.DOUCantidad);

        // Recalcular valores financieros
        // VrBruto = valor antes de descuento (cantidad × precio unitario)
        const valorBruto = cantidadActual * nuevoPrecioUnitario;

        // VrNeto = valor después de descuento + IVA
        let subtotalConDescuento = valorBruto;
        if (nuevoDescuento > 0) {
          const valorDescuento = nuevoPrecioUnitario * (nuevoDescuento / 100);
          const precioConDescuento = nuevoPrecioUnitario - valorDescuento;
          subtotalConDescuento = cantidadActual * precioConDescuento;
        }

        let valorIva = 0;
        if (productoTieneIva && nuevoTieneImpuesto) {
          valorIva =
            subtotalConDescuento * (Number(itemActual.invcaruni.CKIva) / 100);
        }

        const valorNeto = subtotalConDescuento + valorIva;

        // Actualizar item
        const itemActualizado = await tx.dispatchOrderU.update({
          where: {
            DOUId: itemId,
          },
          data: {
            DOUVrUnitario: nuevoPrecioUnitario,
            DOUDescuento: nuevoDescuento,
            DOUTieneImpuesto: nuevoTieneImpuesto,
            DOUDetalle: nuevoDetalle,
            DOUVrBruto: valorBruto,
            DOUVrNeto: valorNeto,
          },
          include: {
            invcaruni: true,
          },
        });

        // Manejar reservas después de actualizar el item (modo AUTOMATICO sin cambio de cantidad)
        if (!quiereReservar && tieneReserva) {
          // Liberar todas las reservas activas
          for (const reserva of reservasActivas) {
            await tx.inventoryReservation.update({
              where: { IRId: reserva.IRId },
              data: {
                IREstado: EstadoReserva.RELEASED,
                IRFechaLiberacion: new Date(),
                IRMotivo: "Reservation deactivated by user",
              },
            });
          }
          // Actualizar flag
          await tx.dispatchOrderU.update({
            where: { DOUId: itemId },
            data: { DOUReservado: false },
          });
        } else if (quiereReservar && !tieneReserva) {
          // Crear nueva reserva si no existe
          const loteFinal = itemActual.DOULote;
          if (loteFinal) {
            await createReservationForItem(
              itemId,
              itemActual.DOUInvcaruniId,
              loteFinal,
              cantidadActual,
              almacen.ALId,
              organizacionId,
              usuario,
              tx,
            );
          }
        }

        // Recalcular totales
        const todosLosItems = await tx.dispatchOrderU.findMany({
          where: {
            DOUNro: dispatchOrder.DOGNro,
            DOUOrganizacionId: organizacionId,
          },
          include: { invcaruni: true },
          orderBy: [
            { invcaruni: { CKDescripcion: "asc" } },
            { DOULote: "asc" },
            { DOUId: "asc" },
          ],
        });

        const totals = calculateOrderTotalsFromItems(todosLosItems);

        await tx.dispatchOrderG.update({
          where: {
            DOGOrganizacionId_DOGOrgSecuencia: {
              DOGOrganizacionId: organizacionId,
              DOGOrgSecuencia: dispatchOrderId,
            },
          },
          data: {
            DOGValorTotalBruto: totals.valorTotalBruto,
            DOGTotalDescuento: totals.totalDescuento,
            DOGTotalIVA: totals.totalIVA,
            DOGValorTotalNeto: totals.valorTotalNeto,
          },
        });

        return {
          items: [itemActualizado],
          warnings: warnings.length > 0 ? warnings : undefined,
        };
      }
    } else {
      // Modo manual: validar lotes
      // Check for duplicate product+lot+document if the lot or document is being changed
      const nuevoLote = updateData.DOULote ?? itemActual.DOULote;
      const nuevoNroDocumento =
        updateData.DOUNroDocumento ?? itemActual.DOUNroDocumento;

      if (
        (updateData.DOULote !== undefined &&
          updateData.DOULote !== itemActual.DOULote) ||
        (updateData.DOUNroDocumento !== undefined &&
          updateData.DOUNroDocumento !== itemActual.DOUNroDocumento)
      ) {
        if (!nuevoLote || !nuevoNroDocumento) {
          throw new Error(
            "Both lot and document number are required when updating lot",
          );
        }

        const existingDuplicateItem = await tx.dispatchOrderU.findFirst({
          where: {
            DOUNro: dispatchOrder.DOGNro,
            DOUOrganizacionId: organizacionId,
            DOUInvcaruniId: itemActual.DOUInvcaruniId,
            DOULote: nuevoLote,
            DOUNroDocumento: nuevoNroDocumento,
            NOT: {
              DOUId: itemId, // Exclude current item
            },
          },
        });

        if (existingDuplicateItem) {
          throw new Error(
            `This product with lot ${nuevoLote} (Doc: ${nuevoNroDocumento}) is already used in this order. Please select a different lot.`,
          );
        }
      }

      // Validar stock del lote (puede ser el actual o uno nuevo)
      const kardex = await tx.kardex.findFirst({
        where: {
          KOrganizacionId: organizacionId,
          KInvcaruniId: itemActual.DOUInvcaruniId,
          KAlmacenId: almacen.ALId,
        },
      });

      if (!kardex) {
        throw new Error("No kardex found for this product");
      }

      if (!nuevoLote || !nuevoNroDocumento) {
        throw new Error("Lot and document number are required for manual mode");
      }

      const kardexLote = await tx.kardexLote.findFirst({
        where: {
          KLKardexId: kardex.KId,
          KLLote: nuevoLote,
          KLNroDocumento: nuevoNroDocumento,
          KLOrganizacionId: organizacionId,
        },
      });

      if (!kardexLote) {
        throw new Error(
          `Lot ${nuevoLote} (Doc: ${nuevoNroDocumento}) not found for product ${itemActual.invcaruni.CKDescripcion}`,
        );
      }

      // Calculate available stock considering reservations (exclude current item's reservation)
      const reservedQty = await getReservedQuantityByLote(
        kardexLote.KLId,
        organizacionId,
        tx,
        itemActual.DOUId, // exclude this item's reservation
      );
      const existenciaDisponible =
        Number(kardexLote.KLExistenciaFin) - reservedQty;
      if (nuevaCantidad > existenciaDisponible) {
        throw new Error(
          `Insufficient stock in lot ${nuevoLote}. Available: ${existenciaDisponible}, Requested: ${nuevaCantidad}`,
        );
      }

      // Recalcular valores financieros
      const productoTieneIva = Number(itemActual.invcaruni.CKIva) > 0;
      // VrBruto = valor antes de descuento (cantidad × precio unitario)
      const valorBruto = nuevaCantidad * nuevoPrecioUnitario;

      // VrNeto = valor después de descuento + IVA
      let subtotalConDescuento = valorBruto;
      if (nuevoDescuento > 0) {
        const valorDescuento = nuevoPrecioUnitario * (nuevoDescuento / 100);
        const precioConDescuento = nuevoPrecioUnitario - valorDescuento;
        subtotalConDescuento = nuevaCantidad * precioConDescuento;
      }

      let valorIva = 0;
      if (productoTieneIva && nuevoTieneImpuesto) {
        valorIva =
          subtotalConDescuento * (Number(itemActual.invcaruni.CKIva) / 100);
      }

      const valorNeto = subtotalConDescuento + valorIva;

      // Preparar datos de actualización
      const updateDataFinal: any = {
        DOUCantidad: nuevaCantidad,
        DOUVrUnitario: nuevoPrecioUnitario,
        DOUDescuento: nuevoDescuento,
        DOUTieneImpuesto: nuevoTieneImpuesto,
        DOUDetalle: nuevoDetalle,
        DOUVrBruto: valorBruto,
        DOUVrNeto: valorNeto,
      };

      // En modo MANUAL, siempre preservar el lote (usar nuevoLote que ya tiene el valor correcto)
      // nuevoLote y nuevoNroDocumento se calculan arriba
      updateDataFinal.DOULote = nuevoLote;
      updateDataFinal.DOUNroDocumento = nuevoNroDocumento;

      // Actualizar item
      const itemActualizado = await tx.dispatchOrderU.update({
        where: {
          DOUId: itemId,
        },
        data: updateDataFinal,
        include: {
          invcaruni: true,
        },
      });

      // Manejar reservas después de actualizar el item
      if (!quiereReservar && tieneReserva) {
        // Liberar todas las reservas activas
        for (const reserva of reservasActivas) {
          await tx.inventoryReservation.update({
            where: { IRId: reserva.IRId },
            data: {
              IREstado: EstadoReserva.RELEASED,
              IRFechaLiberacion: new Date(),
              IRMotivo: "Reserva desactivada por usuario",
            },
          });
        }
        // Actualizar flag
        await tx.dispatchOrderU.update({
          where: { DOUId: itemId },
          data: { DOUReservado: false },
        });
      } else if (quiereReservar) {
        const loteFinal = nuevoLote ?? itemActual.DOULote;

        if (!loteFinal) {
          throw new Error("Lot is required to create reservation");
        }

        if (tieneReserva) {
          // Actualizar reserva existente
          const reserva = reservasActivas[0]; // Tomar la primera

          // Si cambió el lote, liberar y crear nueva
          if (
            updateData.DOULote !== undefined &&
            updateData.DOULote !== itemActual.DOULote
          ) {
            // Liberar reserva anterior
            await tx.inventoryReservation.update({
              where: { IRId: reserva.IRId },
              data: {
                IREstado: EstadoReserva.RELEASED,
                IRFechaLiberacion: new Date(),
                IRMotivo: "Lot changed",
              },
            });

            // Crear nueva reserva con nuevo lote
            await createReservationForItem(
              itemId,
              itemActual.DOUInvcaruniId,
              loteFinal,
              nuevaCantidad,
              almacen.ALId,
              organizacionId,
              usuario,
              tx,
            );
          } else {
            // Solo actualizar cantidad si cambió
            if (updateData.DOUCantidad !== undefined) {
              // Validar nueva cantidad disponible
              const kardexLoteId = reserva.IRKardexLoteId;
              const kardexLote = await tx.kardexLote.findUnique({
                where: { KLId: kardexLoteId },
              });

              if (!kardexLote) {
                throw new Error("KardexLote not found");
              }

              const reservedQty = await getReservedQuantityByLote(
                kardexLoteId,
                organizacionId,
                tx,
                itemId,
              );
              const existenciaDisponible =
                Number(kardexLote.KLExistenciaFin) - reservedQty;

              if (nuevaCantidad > existenciaDisponible) {
                throw new Error(
                  `Insufficient available stock for reservation update. Available: ${existenciaDisponible}, Requested: ${nuevaCantidad}`,
                );
              }

              // Actualizar cantidad de reserva
              await tx.inventoryReservation.update({
                where: { IRId: reserva.IRId },
                data: {
                  IRCantidadReservada: nuevaCantidad,
                },
              });
            }
          }
        } else {
          // Crear nueva reserva
          await createReservationForItem(
            itemId,
            itemActual.DOUInvcaruniId,
            loteFinal,
            nuevaCantidad,
            almacen.ALId,
            organizacionId,
            usuario,
            tx,
          );
        }
      }

      // Recalcular totales
      const todosLosItems = await tx.dispatchOrderU.findMany({
        where: {
          DOUNro: dispatchOrder.DOGNro,
          DOUOrganizacionId: organizacionId,
        },
        include: { invcaruni: true },
        orderBy: [
          { invcaruni: { CKDescripcion: "asc" } },
          { DOULote: "asc" },
          { DOUId: "asc" },
        ],
      });

      const totals = calculateOrderTotalsFromItems(todosLosItems);

      await tx.dispatchOrderG.update({
        where: {
          DOGOrganizacionId_DOGOrgSecuencia: {
            DOGOrganizacionId: organizacionId,
            DOGOrgSecuencia: dispatchOrderId,
          },
        },
        data: {
          DOGValorTotalBruto: totals.valorTotalBruto,
          DOGTotalDescuento: totals.totalDescuento,
          DOGTotalIVA: totals.totalIVA,
          DOGValorTotalNeto: totals.valorTotalNeto,
        },
      });

      return {
        items: [itemActualizado],
        warnings: warnings.length > 0 ? warnings : undefined,
      };
    }
  });
};

/**
 * Elimina un item específico de una dispatch order
 */
export const deleteDispatchOrderItem = async (
  dispatchOrderId: number,
  itemId: number,
  organizacionId: string,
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
      throw new Error("Dispatch order not found");
    }

    if (dispatchOrder.DOGEstado !== EstadoDispatchOrder.DRAFT) {
      throw new Error("Can only delete items from DRAFT dispatch orders");
    }

    // 2. Validar item
    const item = await tx.dispatchOrderU.findUnique({
      where: {
        DOUId: itemId,
      },
    });

    if (!item) {
      throw new Error("Item not found");
    }

    if (
      item.DOUNro !== dispatchOrder.DOGNro ||
      item.DOUOrganizacionId !== organizacionId
    ) {
      throw new Error("Item does not belong to this dispatch order");
    }

    // 3. Eliminar TODAS las reservas asociadas antes de eliminar el item
    // (necesario para evitar FK constraint)
    await tx.inventoryReservation.deleteMany({
      where: {
        IRDispatchOrderUId: itemId,
      },
    });

    // 4. Eliminar item
    await tx.dispatchOrderU.delete({
      where: {
        DOUId: itemId,
      },
    });

    // 5. Recalcular totales
    const todosLosItems = await tx.dispatchOrderU.findMany({
      where: {
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: organizacionId,
      },
      include: { invcaruni: true },
      orderBy: [
        { invcaruni: { CKDescripcion: "asc" } },
        { DOULote: "asc" },
        { DOUId: "asc" },
      ],
    });

    const totals = calculateOrderTotalsFromItems(todosLosItems);

    await tx.dispatchOrderG.update({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: dispatchOrderId,
        },
      },
      data: {
        DOGValorTotalBruto: totals.valorTotalBruto,
        DOGTotalDescuento: totals.totalDescuento,
        DOGTotalIVA: totals.totalIVA,
        DOGValorTotalNeto: totals.valorTotalNeto,
      },
    });
  });
};

/**
 * Elimina una dispatch order en estado DRAFT
 */
export const deleteDispatchOrder = async (
  id: number,
  organizacionId: string,
) => {
  return prisma.$transaction(async (tx) => {
    const dispatchOrder = await tx.dispatchOrderG.findUnique({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: id,
        },
      },
    });

    if (!dispatchOrder) {
      throw new Error("Dispatch order not found");
    }

    if (dispatchOrder.DOGEstado !== EstadoDispatchOrder.DRAFT) {
      throw new Error("Can only delete DRAFT dispatch orders");
    }

    // Eliminar items primero
    await tx.dispatchOrderU.deleteMany({
      where: {
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: organizacionId,
      },
    });

    // Eliminar dispatch order
    await tx.dispatchOrderG.delete({
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: id,
        },
      },
    });
  });
};

/**
 * Actualiza la cantidad devuelta de un item (temporal para tiempo real)
 * Solo permite actualizar cuando el dispatch está en estado DISPATCHED
 */
export const updateCantidadDevuelta = async (
  dispatchOrderId: number,
  itemId: number,
  cantidadDevuelta: number,
  organizacionId: string,
  usuario: string,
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
      throw new Error("Dispatch order not found");
    }

    // 2. Validar que esté en estado DISPATCHED
    if (dispatchOrder.DOGEstado !== EstadoDispatchOrder.DISPATCHED) {
      throw new Error(
        "Can only update returned quantity for DISPATCHED dispatch orders",
      );
    }

    // 3. Obtener item actual
    const itemActual = await tx.dispatchOrderU.findUnique({
      where: {
        DOUId: itemId,
      },
    });

    if (!itemActual) {
      throw new Error("Item not found");
    }

    if (
      itemActual.DOUNro !== dispatchOrder.DOGNro ||
      itemActual.DOUOrganizacionId !== organizacionId
    ) {
      throw new Error("Item does not belong to this dispatch order");
    }

    // 4. Validar que cantidad devuelta no exceda cantidad despachada
    const cantidadDespachada = Number(itemActual.DOUCantidad);
    if (cantidadDevuelta > cantidadDespachada) {
      throw new Error(
        `Returned quantity (${cantidadDevuelta}) cannot exceed dispatched quantity (${cantidadDespachada})`,
      );
    }

    // 5. Actualizar cantidad devuelta
    await tx.dispatchOrderU.update({
      where: {
        DOUId: itemId,
      },
      data: {
        usuario,
        creadoOModificado: new Date(),
      },
    });

    // 6. Obtener items actualizados
    const items = await tx.dispatchOrderU.findMany({
      where: {
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: organizacionId,
      },
      include: {
        invcaruni: {
          include: {
            grupo: true,
            unidadDeMedida: true,
          },
        },
      },
      orderBy: [
        { invcaruni: { CKDescripcion: "asc" } },
        { DOULote: "asc" },
        { DOUId: "asc" },
      ],
    });

    return items;
  });
};

/**
 * Obtiene los movimientos de salida (Movkar) para un dispatch order
 * Estos movimientos se crearon al emitir el dispatch order
 */
export const obtenerMovimientosSalida = async (
  dispatchOrderId: number,
  organizacionId: string,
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
      throw new Error("Dispatch order not found");
    }

    // 2. Obtener tipo de movimiento de salida para facturas
    const tipoMovimientoSalida = await obtenerTipoMovimientoFactura(
      organizacionId,
      tx,
    );

    // 3. Buscar movimientos de salida por número de documento
    const movimientos = await tx.movkar.findMany({
      where: {
        MVOrganizacionId: organizacionId,
        MVNroDocumento: dispatchOrder.DOGNro.toString(),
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
 */
export const obtenerItemsDisponiblesParaDevolucion = async (
  dispatchOrderId: number,
  organizacionId: string,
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
      throw new Error("Dispatch order not found");
    }

    // 2. Validar que esté en estado DISPATCHED o EMITTED
    if (
      dispatchOrder.DOGEstado !== EstadoDispatchOrder.DISPATCHED &&
      dispatchOrder.DOGEstado !== EstadoDispatchOrder.EMITTED
    ) {
      throw new Error(
        "Returns can only be created for DISPATCHED or EMITTED dispatch orders",
      );
    }

    // 3. Obtener tipo de movimiento de salida (para identificar items originales)
    const tipoMovimientoSalida = await obtenerTipoMovimientoFactura(
      organizacionId,
      tx,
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
      orderBy: [
        { invcaruni: { CKDescripcion: "asc" } },
        { DOULote: "asc" },
        { DOUId: "asc" },
      ],
    });

    // 5. Obtener tipo de movimiento de entrada para devoluciones
    const tipoMovimientoEntrada = await obtenerTipoMovimientoDevolucion(
      organizacionId,
      tx,
    );

    // 6. Obtener items de devolución existentes (para calcular cantidad ya devuelta)
    const itemsDevolucion = await tx.dispatchOrderU.findMany({
      where: {
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: organizacionId,
        DOUTipoMovimientoId: tipoMovimientoEntrada.TId,
      },
    });

    // 7. Agrupar devoluciones por producto+lote+documento para calcular total devuelto
    const devolucionesPorItem = new Map<string, number>();
    for (const devolucion of itemsDevolucion) {
      if (devolucion.DOULote && devolucion.DOUNroDocumento) {
        const key = `${devolucion.DOUInvcaruniId}-${devolucion.DOULote}-${devolucion.DOUNroDocumento}`;
        const cantidadActual = devolucionesPorItem.get(key) || 0;
        devolucionesPorItem.set(
          key,
          cantidadActual + Number(devolucion.DOUCantidad),
        );
      }
    }

    // 8. Calcular cantidad disponible para cada item original
    const itemsDisponibles = itemsOriginales
      .map((item) => {
        if (!item.DOULote || !item.DOUNroDocumento) {
          return null; // Items sin lote o documento no se pueden devolver
        }

        const key = `${item.DOUInvcaruniId}-${item.DOULote}-${item.DOUNroDocumento}`;
        const cantidadYaDevuelta = devolucionesPorItem.get(key) || 0;
        const cantidadDisponible =
          Number(item.DOUCantidad) - cantidadYaDevuelta;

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
          loteDocumento: item.DOUNroDocumento,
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
 */
export const crearDevoluciones = async (
  dispatchOrderId: number,
  devoluciones: Array<{
    DOUId: number; // ID del item original
    DOUCantidad: number; // Cantidad a devolver
  }>,
  organizacionId: string,
  usuario: string,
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
      throw new Error("Dispatch order not found");
    }

    // 2. Validar que esté en estado DISPATCHED o EMITTED
    if (
      dispatchOrder.DOGEstado !== EstadoDispatchOrder.DISPATCHED &&
      dispatchOrder.DOGEstado !== EstadoDispatchOrder.EMITTED
    ) {
      throw new Error(
        "Returns can only be created for DISPATCHED or EMITTED dispatch orders",
      );
    }

    // 3. Obtener tipos de movimiento
    const tipoMovimientoSalida = await obtenerTipoMovimientoFactura(
      organizacionId,
      tx,
    );
    const tipoMovimientoEntrada = await obtenerTipoMovimientoDevolucion(
      organizacionId,
      tx,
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
      throw new Error("Some items were not found or are not valid");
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
      if (devolucion.DOULote && devolucion.DOUNroDocumento) {
        const key = `${devolucion.DOUInvcaruniId}-${devolucion.DOULote}-${devolucion.DOUNroDocumento}`;
        const cantidadActual = devolucionesPorItem.get(key) || 0;
        devolucionesPorItem.set(
          key,
          cantidadActual + Number(devolucion.DOUCantidad),
        );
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
      DOUNroDocumento: string;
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
        (item) => item.DOUId === devolucion.DOUId,
      );

      if (!itemOriginal) {
        throw new Error(`Original item ${devolucion.DOUId} not found`);
      }

      if (!itemOriginal.DOULote || !itemOriginal.DOUNroDocumento) {
        throw new Error(
          `Item ${itemOriginal.invcaruni.CKDescripcion} does not have a lot and document number assigned`,
        );
      }

      // Validar cantidad disponible
      const key = `${itemOriginal.DOUInvcaruniId}-${itemOriginal.DOULote}-${itemOriginal.DOUNroDocumento}`;
      const cantidadYaDevuelta = devolucionesPorItem.get(key) || 0;
      const cantidadDisponible =
        Number(itemOriginal.DOUCantidad) - cantidadYaDevuelta;

      if (devolucion.DOUCantidad > cantidadDisponible) {
        throw new Error(
          `Return quantity (${devolucion.DOUCantidad}) exceeds available quantity (${cantidadDisponible}) for product ${itemOriginal.invcaruni.CKDescripcion}, lot ${itemOriginal.DOULote} (Doc: ${itemOriginal.DOUNroDocumento})`,
        );
      }

      if (devolucion.DOUCantidad <= 0) {
        throw new Error(
          `Return quantity must be greater than 0 for product ${itemOriginal.invcaruni.CKDescripcion}`,
        );
      }

      // Calcular valores financieros (usar los mismos del item original)
      const precioUnitario = Number(itemOriginal.DOUVrUnitario);
      const descuento = Number(itemOriginal.DOUDescuento);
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
        DOUVrBruto: -precioBruto, // NEGATIVO para que reste del total
        DOUVrNeto: -precioNeto, // NEGATIVO para que reste del total
        DOUVrUnitario: precioUnitario, // Already converted to number above
        DOUDescuento: descuento, // Already converted to number above
        DOUTieneImpuesto: itemOriginal.DOUTieneImpuesto,
        DOUDetalle: `Return of item ${itemOriginal.invcaruni.CKDescripcion}`,
        DOUReservado: false,
        DOULote: itemOriginal.DOULote,
        DOUNroDocumento: itemOriginal.DOUNroDocumento,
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
        throw new Error(
          `No kardex found for product ${itemOriginal.invcaruni.CKDescripcion}`,
        );
      }

      // Find KardexLote by lot AND document number (from the original dispatch order item)
      const kardexLote = await tx.kardexLote.findFirst({
        where: {
          KLKardexId: kardex.KId,
          KLLote: itemOriginal.DOULote,
          KLNroDocumento: itemOriginal.DOUNroDocumento, // From original dispatch order item
          KLOrganizacionId: organizacionId,
        },
      });

      if (!kardexLote) {
        throw new Error(
          `Lot ${lote} not found for product ${itemOriginal.invcaruni.CKDescripcion}`,
        );
      }

      // Calcular MVImpuesto
      const mvImpuesto = itemOriginal.DOUTieneImpuesto
        ? Number(itemOriginal.invcaruni.CKIva)
        : 0;

      const costoPromedio = await obtenerCostoPromedioProducto(
        tx,
        organizacionId,
        itemOriginal.DOUInvcaruniId,
        almacen.ALId,
      );

      // Crear movimiento de ENTRADA
      await crearMovimientoConTx(
        tx,
        {
          MVTipoMovimientoId: tipoMovimientoEntrada.TId,
          MVCantidad: cantidad,
          MVClienteId: null,
          MVProveedorId: null,
          MVNroDocumento: dispatchOrder.DOGNro.toString(),
          MVFecha: fechaDevolucion,
          MVPedido: 0,
          MVCostoPrecio: Number(itemOriginal.DOUVrUnitario),
          MVCostoSalida: costoPromedio.costoPromedio, // Se calcula automáticamente para entradas
          MVDescuento: Number(itemOriginal.DOUDescuento),
          MVImpuesto: mvImpuesto,
          MVEsCostoTemporalCero: false,
          MVLote: lote,
          MVLoteNroDocumento: itemOriginal.DOUNroDocumento,
          invcaruniId: itemOriginal.DOUInvcaruniId,
          almacenId: almacen.ALId,
          organizacionId: organizacionId,
          ciudadId: kardexLote.KLCiudadId,
        },
        usuario,
        true, // Activar opcion de devolucion
      );
    }

    // 10. Recalcular totales del dispatch order
    const todosLosItems = await tx.dispatchOrderU.findMany({
      where: {
        DOUNro: dispatchOrder.DOGNro,
        DOUOrganizacionId: organizacionId,
      },
      include: { invcaruni: true },
    });

    const totals = calculateOrderTotalsFromItems(todosLosItems);

    await tx.dispatchOrderG.update({
      where: { DOGId: dispatchOrder.DOGId },
      data: {
        DOGValorTotalBruto: totals.valorTotalBruto,
        DOGTotalDescuento: totals.totalDescuento,
        DOGTotalIVA: totals.totalIVA,
        DOGValorTotalNeto: totals.valorTotalNeto,
      },
    });

    // 10.5. Check if all items are fully returned and mark as ANULATED if so
    // Reuse todosLosItems instead of fetching again
    const todosLosItemsOriginales = todosLosItems.filter(
      (item) => item.DOUTipoMovimientoId === tipoMovimientoSalida.TId,
    );

    const todosLosItemsDevolucion = todosLosItems.filter(
      (item) => item.DOUTipoMovimientoId === tipoMovimientoEntrada.TId,
    );

    // Group returns by product+lote+document to calculate total returned per item
    const devolucionesPorItemCheck = new Map<string, number>();
    for (const devolucion of todosLosItemsDevolucion) {
      if (devolucion.DOULote && devolucion.DOUNroDocumento) {
        const key = `${devolucion.DOUInvcaruniId}-${devolucion.DOULote}-${devolucion.DOUNroDocumento}`;
        const cantidadActual = devolucionesPorItemCheck.get(key) || 0;
        devolucionesPorItemCheck.set(
          key,
          cantidadActual + Number(devolucion.DOUCantidad),
        );
      }
    }

    // Check if all original items are fully returned
    let allItemsFullyReturned = true;
    for (const itemOriginal of todosLosItemsOriginales) {
      // Skip items without lot/document (they can't be returned)
      if (!itemOriginal.DOULote || !itemOriginal.DOUNroDocumento) {
        continue; // These items don't count towards cancellation check
      }

      const key = `${itemOriginal.DOUInvcaruniId}-${itemOriginal.DOULote}-${itemOriginal.DOUNroDocumento}`;
      const cantidadDevuelta = devolucionesPorItemCheck.get(key) || 0;
      const cantidadOriginal = Number(itemOriginal.DOUCantidad);

      // If any item is not fully returned, set flag to false
      if (cantidadDevuelta < cantidadOriginal) {
        allItemsFullyReturned = false;
        break;
      }
    }

    // If all items are fully returned, mark dispatch order as ANULATED
    if (allItemsFullyReturned && todosLosItemsOriginales.length > 0) {
      await tx.dispatchOrderG.update({
        where: { DOGId: dispatchOrder.DOGId },
        data: {
          DOGEstado: EstadoDispatchOrder.ANULATED,
        },
      });
    }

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

/**
 * Anula una dispatch order (EMITTED o DISPATCHED -> ANULATED)
 * Crea movimientos de entrada para revertir todos los movimientos de salida
 * No recalcula el costo promedio
 */
export const anularDispatchOrder = async (
  dispatchOrderId: number,
  organizacionId: string,
  usuario: string,
  razonAnulacion?: string,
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
      include: {
        dispatchOrderU: {
          include: {
            invcaruni: {
              include: {
                grupo: true,
                unidadDeMedida: true,
              },
            },
            tipoMovimiento: true,
          },
        },
      },
    });

    if (!dispatchOrder) {
      throw new Error("Dispatch order not found");
    }

    // 2. Validar que esté en estado EMITTED o DISPATCHED
    if (
      dispatchOrder.DOGEstado !== EstadoDispatchOrder.EMITTED &&
      dispatchOrder.DOGEstado !== EstadoDispatchOrder.DISPATCHED &&
      dispatchOrder.DOGEstado !== EstadoDispatchOrder.ANULATED
    ) {
      throw new Error(
        "Only EMITTED or DISPATCHED dispatch orders can be annulled",
      );
    }

    // 4. Obtener tipos de movimiento
    const tipoMovimientoSalida = await obtenerTipoMovimientoFactura(
      organizacionId,
      tx,
    );
    const tipoMovimientoEntrada = await obtenerTipoMovimientoAnulacion(
      organizacionId,
      tx,
    );

    // 5. Obtener almacén
    const almacen = await obtenerAlmacenParaFactura(organizacionId, tx);

    // 6. Obtener items originales (solo items de salida, no devoluciones)
    const itemsOriginales = dispatchOrder.dispatchOrderU.filter(
      (item) =>
        item.tipoMovimiento &&
        item.tipoMovimiento.TTipo === 2 && // Exit type
        item.tipoMovimiento.TProposito === TipoPropositoMovkar.DISPATCH_ORDER,
    );

    if (itemsOriginales.length === 0) {
      throw new Error("No original items found to annul");
    }

    // 7. Obtener items de devolución existentes para calcular cantidad ya devuelta
    const itemsDevolucion = dispatchOrder.dispatchOrderU.filter(
      (item) =>
        item.tipoMovimiento &&
        item.tipoMovimiento.TProposito ===
          TipoPropositoMovkar.DISPATCH_ORDER_DEVOLUCION,
    );

    // 8. Agrupar devoluciones por producto+lote+documento para calcular cantidad ya devuelta
    const devolucionesPorItem = new Map<string, number>();
    for (const devolucion of itemsDevolucion) {
      if (devolucion.DOULote && devolucion.DOUNroDocumento) {
        const key = `${devolucion.DOUInvcaruniId}-${devolucion.DOULote}-${devolucion.DOUNroDocumento}`;
        const cantidadActual = devolucionesPorItem.get(key) || 0;
        devolucionesPorItem.set(
          key,
          cantidadActual + Number(devolucion.DOUCantidad),
        );
      }
    }

    // 9. Calcular items para anular (solo los que tienen cantidad restante)
    const itemsParaAnular: Array<{
      itemOriginal: (typeof itemsOriginales)[0];
      cantidadRestante: number;
    }> = [];

    for (const item of itemsOriginales) {
      if (!item.DOULote || !item.DOUNroDocumento) {
        // Items without lot/document can't be annulled (shouldn't happen for EMITTED/DISPATCHED)
        continue;
      }

      const key = `${item.DOUInvcaruniId}-${item.DOULote}-${item.DOUNroDocumento}`;
      const cantidadYaDevuelta = devolucionesPorItem.get(key) || 0;
      const cantidadRestante = Number(item.DOUCantidad) - cantidadYaDevuelta;

      if (cantidadRestante > 0) {
        itemsParaAnular.push({
          itemOriginal: item,
          cantidadRestante,
        });
      }
    }

    if (itemsParaAnular.length === 0) {
      throw new Error(
        "All items have already been returned. Nothing to annul.",
      );
    }

    // 10. Obtener movimientos de salida originales para obtener el costo
    const movimientosSalida = await tx.movkar.findMany({
      where: {
        MVOrganizacionId: organizacionId,
        MVNroDocumento: dispatchOrder.DOGNro.toString(),
        MVTipoMovimientoId: tipoMovimientoSalida.TId,
        MVClienteId: dispatchOrder.DOGClienteId,
      },
    });

    // Crear un mapa de movimientos por producto+lote+documento para obtener el costo
    const movimientosPorItem = new Map<string, (typeof movimientosSalida)[0]>();
    for (const movimiento of movimientosSalida) {
      const key = `${movimiento.MVInvcaruniId}-${movimiento.MVLote}-${movimiento.MVLoteNroDocumento || ""}`;
      movimientosPorItem.set(key, movimiento);
    }

    // 11. Crear DispatchOrderU items de devolución (con valores negativos)
    const itemsACrear = [];
    const fechaAnulacion = new Date();

    for (const { itemOriginal, cantidadRestante } of itemsParaAnular) {
      // Calcular valores financieros (similar a crearDevoluciones)
      const precioUnitario = Number(itemOriginal.DOUVrUnitario);
      const descuento = Number(itemOriginal.DOUDescuento);
      const productoTieneIva = Number(itemOriginal.invcaruni.CKIva) > 0;

      const precioBruto = cantidadRestante * precioUnitario;
      let subtotalNeto = precioBruto;
      if (descuento > 0) {
        const valorDescuento = precioUnitario * (descuento / 100);
        const precioConDescuento = precioUnitario - valorDescuento;
        subtotalNeto = cantidadRestante * precioConDescuento;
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
        DOUCantidad: cantidadRestante,
        DOUVrBruto: -precioBruto, // NEGATIVO para que reste del total
        DOUVrNeto: -precioNeto, // NEGATIVO para que reste del total
        DOUVrUnitario: precioUnitario,
        DOUDescuento: descuento,
        DOUTieneImpuesto: itemOriginal.DOUTieneImpuesto,
        DOUDetalle: razonAnulacion
          ? `Annulment of dispatch order ${dispatchOrder.DOGNro}. Reason: ${razonAnulacion}`
          : `Annulment of dispatch order ${dispatchOrder.DOGNro}`,
        DOUReservado: false,
        DOULote: itemOriginal.DOULote,
        DOUNroDocumento: itemOriginal.DOUNroDocumento,
        DOUModoSalida: "MANUAL" as const,
        usuario,
      });
    }

    // 12. Crear items de devolución
    await tx.dispatchOrderU.createMany({
      data: itemsACrear,
    });

    // 13. Crear movimientos de entrada para cada item restante
    for (const { itemOriginal, cantidadRestante } of itemsParaAnular) {
      // Validar que el item tenga lote (ya validado arriba, pero por seguridad)
      if (!itemOriginal.DOULote || !itemOriginal.DOUNroDocumento) {
        throw new Error(
          `Item ${itemOriginal.invcaruni.CKDescripcion} does not have a lot and document assigned`,
        );
      }

      // Buscar el movimiento de salida original para obtener el costo
      const key = `${itemOriginal.DOUInvcaruniId}-${itemOriginal.DOULote}-${itemOriginal.DOUNroDocumento}`;
      const movimientoSalida = movimientosPorItem.get(key);

      if (!movimientoSalida) {
        throw new Error(
          `Original exit movement not found for item ${itemOriginal.invcaruni.CKDescripcion}, lot ${itemOriginal.DOULote}`,
        );
      }

      // Validar kardex y lote
      const kardex = await tx.kardex.findFirst({
        where: {
          KOrganizacionId: organizacionId,
          KInvcaruniId: itemOriginal.DOUInvcaruniId,
          KAlmacenId: almacen.ALId,
        },
      });

      if (!kardex) {
        throw new Error(
          `No kardex found for product ${itemOriginal.invcaruni.CKDescripcion}`,
        );
      }

      const kardexLote = await tx.kardexLote.findFirst({
        where: {
          KLKardexId: kardex.KId,
          KLLote: itemOriginal.DOULote,
          KLNroDocumento: itemOriginal.DOUNroDocumento,
          KLOrganizacionId: organizacionId,
        },
      });

      if (!kardexLote) {
        throw new Error(
          `Lot ${itemOriginal.DOULote} (Doc: ${itemOriginal.DOUNroDocumento}) not found for product ${itemOriginal.invcaruni.CKDescripcion}`,
        );
      }

      // Calcular MVImpuesto
      const mvImpuesto = itemOriginal.DOUTieneImpuesto
        ? Number(itemOriginal.invcaruni.CKIva)
        : 0;

      // Usar el costo de salida original (MVCostoSalida) para la entrada
      // Esto evita recalcular el costo promedio
      const costoSalidaOriginal = Number(movimientoSalida.MVCostoSalida);

      // Crear movimiento de ENTRADA usando el mismo costo de salida
      await crearMovimientoConTx(
        tx,
        {
          MVTipoMovimientoId: tipoMovimientoEntrada.TId,
          MVCantidad: cantidadRestante, // Usar cantidad restante, no la original
          MVClienteId: null,
          MVProveedorId: null,
          MVNroDocumento: dispatchOrder.DOGNro.toString(),
          MVFecha: fechaAnulacion,
          MVPedido: 0,
          MVCostoPrecio: Number(itemOriginal.DOUVrUnitario),
          MVCostoSalida: costoSalidaOriginal, // Usar el costo original de salida
          MVDescuento: Number(itemOriginal.DOUDescuento),
          MVImpuesto: mvImpuesto,
          MVEsCostoTemporalCero: false,
          MVLote: itemOriginal.DOULote,
          MVLoteNroDocumento: itemOriginal.DOUNroDocumento,
          invcaruniId: itemOriginal.DOUInvcaruniId,
          almacenId: almacen.ALId,
          organizacionId: organizacionId,
          ciudadId: kardexLote.KLCiudadId,
        },
        usuario,
        true, // devolucionDeCliente = true para usar DISPATCH_ORDER_DEVOLUCION
      );
    }

    // 15. Actualizar estado del dispatch order a ANULATED y recalcular totales
    await tx.dispatchOrderG.update({
      where: { DOGId: dispatchOrder.DOGId },
      data: {
        DOGEstado: EstadoDispatchOrder.ANULATED,
        DOGValorTotalBruto: 0,
        DOGTotalDescuento: 0,
        DOGTotalIVA: 0,
        DOGValorTotalNeto: 0,
        creadoOModificado: fechaAnulacion,
        usuario,
      },
    });

    // 16. Obtener el dispatch order actualizado para retornar
    const dispatchOrderAnulado = await tx.dispatchOrderG.findUnique({
      where: { DOGId: dispatchOrder.DOGId },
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
        dispatchOrderU: {
          include: {
            tipoMovimiento: true,
            invcaruni: {
              include: {
                grupo: true,
                unidadDeMedida: true,
              },
            },
          },
          orderBy: [
            { invcaruni: { CKDescripcion: "asc" } },
            { DOULote: "asc" },
            { DOUId: "asc" },
          ],
        },
      },
    });

    return dispatchOrderAnulado;
  });
};
