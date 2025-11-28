import { Prisma, EstadoDispatchOrder } from "@prisma/client";
import {
  CrearDispatchOrderDto,
  ActualizarDispatchOrderDto,
  DispatchOrderItemDto,
  ListDispatchOrdersQuery,
  EmitirDispatchOrderDto,
} from "./dispatch-order.validator";
import { prisma } from "../../server";
import { handlePrismaError } from "../../utils/prismaErrorHandler";
import {
  crearMovimientoConTx,
  obtenerLotesParaSalida,
} from "../movkar/movkar.service";
import { uploadDocuments } from "../dispatch-order-documents/dispatch-order-documents.service";
import { Express } from "express-serve-static-core";
import {
  getReservedQuantityByLote,
  consumeReservationsForDispatchOrder,
} from "../reservations/reservations.service";
import { EstadoReserva } from "@prisma/client";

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
  options: ListDispatchOrdersOptions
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
    where.OR = [...(isNumber ? [{ DOGNro: searchNumber }] : [])];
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
 */
export const getDispatchOrderBySecuencia = async (
  orgSecuencia: number,
  organizacionId: string
) => {
  return prisma.dispatchOrderG.findUnique({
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
          invcaruni: {
            include: {
              grupo: true,
              unidadDeMedida: true,
            },
          },
        },
        orderBy: [{ invcaruni: { CKDescripcion: "asc" } }, { DOULote: "asc" }],
      },
      dispatchOrderDocuments: {
        orderBy: {
          DODUploadedAt: "desc",
        },
      },
    },
  });
};

/**
 * Obtiene el siguiente número de dispatch order disponible
 * Basado en COBOL lines 174-180
 */
export const getSiguienteNumeroDispatchOrder = async (
  organizacionId: string
) => {
  const ultimoDispatchOrder = await prisma.dispatchOrderG.findFirst({
    where: { DOGOrganizacionId: organizacionId },
    orderBy: { DOGNro: "desc" },
  });

  return (ultimoDispatchOrder?.DOGNro || 0) + 1;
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
    throw new Error(
      "No se encontró un tipo de movimiento de salida configurado para facturas. Por favor, configure un tipo de movimiento con TFactura=true."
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
    throw new Error(
      "No se encontró ningún almacén registrado para la organización. Por favor, registre al menos un almacén."
    );
  }

  return almacen;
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
  tx: Prisma.TransactionClient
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
  tx: Prisma.TransactionClient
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
  tx: Prisma.TransactionClient
) {
  // 1. Obtener kardexLoteId
  const kardexLoteId = await getKardexLoteIdByLoteNumber(
    lote,
    invcaruniId,
    almacenId,
    organizacionId,
    tx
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
    dispatchOrderUId // Excluir reserva actual si existe
  );

  const existenciaDisponible = Number(kardexLote.KLExistenciaFin) - reservedQty;
  if (cantidad > existenciaDisponible) {
    throw new Error(
      `Insufficient available stock for reservation. Available: ${existenciaDisponible}, Requested: ${cantidad}`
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
  organizacionId: string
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
        `Product with ID ${item.DOUInvcaruniId} not found in organization`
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
      0
    );

    // Validar stock disponible (excepto grupo 999, código 00009)
    if (producto.CKGrupoId !== 999 || producto.CKCodigo !== 9) {
      if (item.DOUCantidad > existenciaTotal) {
        stockErrors.push(
          `Insufficient stock for ${producto.CKDescripcion}. Available: ${existenciaTotal}, Requested: ${item.DOUCantidad}`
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
  isManual: boolean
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
        `Quantity is required for product ${producto.CKDescripcion}`
      );
    }

    // Validar descuento contra tope permitido (COBOL lines 563-569)
    if (Number(producto.CKPorcenMargenTopeDesc) > 0) {
      if (item.DOUDescuento > Number(producto.CKPorcenMargenTopeDesc)) {
        throw new Error(
          `Discount ${item.DOUDescuento}% exceeds maximum allowed ${producto.CKPorcenMargenTopeDesc}% for ${producto.CKDescripcion}`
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
  usuario: string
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
  organizacionId: string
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
  data: EmitirDispatchOrderDto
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
      include: {
        dispatchOrderU: {
          include: {
            invcaruni: true,
          },
          orderBy: [
            { invcaruni: { CKDescripcion: "asc" } },
            { DOULote: "asc" },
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

    // 3. Validar que todos los items tengan DOULote asignado
    for (const item of dispatchOrder.dispatchOrderU) {
      if (!item.DOULote) {
        throw new Error(
          `Item ${item.invcaruni.CKDescripcion} does not have a lot assigned. All items must have a lot before emitting.`
        );
      }
    }

    // 4. Obtener datos necesarios para movimientos de inventario
    const fechaEmision = new Date();
    const tipoMovimientoFactura = await obtenerTipoMovimientoFactura(
      organizacionId,
      tx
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
          `Item ${item.invcaruni.CKDescripcion} does not have a lot assigned`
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
          `No kardex found for product ${item.invcaruni.CKDescripcion}`
        );
      }

      // Validar que el lote existe y tiene suficiente stock
      const kardexLote = await tx.kardexLote.findFirst({
        where: {
          KLKardexId: kardex.KId,
          KLLote: item.DOULote,
          KLOrganizacionId: organizacionId,
        },
      });

      if (!kardexLote) {
        throw new Error(
          `Lot ${item.DOULote} not found for product ${item.invcaruni.CKDescripcion}`
        );
      }

      // Calculate available stock considering reservations
      const reservedQty = await getReservedQuantityByLote(
        kardexLote.KLId,
        organizacionId,
        tx
      );
      const existenciaDisponible =
        Number(kardexLote.KLExistenciaFin) - reservedQty;
      if (item.DOUCantidad > existenciaDisponible) {
        throw new Error(
          `Insufficient stock in lot ${item.DOULote} for product ${item.invcaruni.CKDescripcion}. Available: ${existenciaDisponible}, Requested: ${item.DOUCantidad}`
        );
      }

      try {
        // Crear movimiento en modo manual usando el lote del item
        await crearMovimientoConTx(
          tx,
          {
            MVTipoMovimientoId: tipoMovimientoFactura.TId,
            MVCantidad: Number(item.DOUCantidad),
            MVClienteId: dispatchOrderEmitida.DOGClienteId,
            MVProveedorId: null,
            MVNroDocumento: dispatchOrderEmitida.DOGNro,
            MVFecha: fechaEmision,
            MVPedido: 0,
            MVCostoPrecio: 0, // Se calcula automáticamente para salidas
            MVDescuento: Number(item.DOUDescuento),
            MVImpuesto: mvImpuesto,
            MVEsCostoTemporalCero: false,
            modoSalida: "manual", // Siempre manual porque cada item ya tiene su lote
            lotesManual: [
              { lote: item.DOULote, cantidad: Number(item.DOUCantidad) },
            ],
            kardexLoteId: 1, // Valor dummy requerido por el validador
            invcaruniId: item.DOUInvcaruniId,
            almacenId: almacen.ALId,
            organizacionId: organizacionId,
            ciudadId: dispatchOrderEmitida.DOGCiudadId,
          },
          dispatchOrderEmitida.usuario
        );
      } catch (error: any) {
        // Si falla por stock insuficiente u otro error, hacer rollback
        throw new Error(
          `Error al crear movimiento de inventario para el producto ${item.invcaruni.CKDescripcion}: ${error.message}`
        );
      }
    }

    // Consume all reservations for this dispatch order
    await consumeReservationsForDispatchOrder(
      dispatchOrder.DOGId,
      organizacionId,
      tx
    );

    return dispatchOrderEmitida;
  });
};

/**
 * Despacha una dispatch order (EMITTED -> DISPATCHED)
 * Sube documentos firmados y cambia el estado
 */
export const dispatchOrder = async (
  sequence: number,
  files: Express.Multer.File[],
  organizacionId: string,
  usuario: string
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
        `Cannot dispatch order in ${dispatchOrder.DOGEstado} state. Order must be EMITTED.`
      );
    }

    // 3. Validar que haya al menos un documento
    if (!files || files.length === 0) {
      throw new Error("At least one document is required to dispatch");
    }

    // 4. Subir documentos a S3 y guardar metadata
    // Note: This happens outside the transaction since S3 operations are not transactional
    // If S3 upload fails, the transaction will rollback
    const uploadedDocuments = await uploadDocuments(
      files,
      dispatchOrder.DOGId, // use sequence instead of id
      organizacionId,
      usuario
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
          ],
        },
        dispatchOrderDocuments: true,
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
  usuario: string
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

    // 3. Obtener siguiente número de dispatch order
    const siguienteNumero = await getSiguienteNumeroDispatchOrder(
      organizacionId
    );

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
        DOGNro: siguienteNumero,
        DOGOrgSecuencia: siguienteSecuencial,
        DOGClienteId: data.DOGClienteId,
        DOGVendedorId: data.DOGVendedorId || null,
        DOGPago: data.DOGPago,
        DOGTipo: data.DOGTipo,
        DOGZona: data.DOGZona,
        DOGValorTotalNeto: 0,
        DOGValorTotalBruto: 0,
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
    DOUReservar?: boolean; // Checkbox para reservar
  },
  modoSalida: "MANUAL" | "AUTOMATICO",
  organizacionId: string,
  usuario: string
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

    // 4. Procesar según modo
    let itemsACrear: Array<{
      DOUNro: number;
      DOUOrganizacionId: string;
      DOUInvcaruniId: number;
      DOUDispatchOrderGId: number;
      DOUCantidad: number;
      DOUVrBruto: number;
      DOUVrNeto: number;
      DOUVrUnitario: number;
      DOUDescuento: number;
      DOUTieneImpuesto: boolean;
      DOUDetalle: string;
      DOUReservado: boolean;
      DOULote: number | null;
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
        item.DOUCantidad
      );

      // Calcular valores financieros
      const productoTieneIva = Number(producto.CKIva) > 0;
      const precioUnitario = item.DOUVrUnitario;
      const descuento = item.DOUDescuento;

      // Crear un DispatchOrderU por cada lote usado
      for (const { lote, cantidad } of distribucionLotes) {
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
          DOUCantidad: cantidad,
          DOUVrBruto: precioBruto,
          DOUVrNeto: precioNeto,
          DOUVrUnitario: precioUnitario,
          DOUDescuento: descuento,
          DOUTieneImpuesto: item.DOUTieneImpuesto,
          DOUDetalle: "",
          DOUReservado: false,
          DOULote: lote,
          DOUModoSalida: modoSalida,
          usuario,
        });
      }
    } else {
      // Modo manual: validar lote específico
      if (!item.DOULote) {
        throw new Error("Lot is required for manual mode");
      }

      // Check for duplicate product+lot combination in this dispatch order
      const existingDuplicateItem = await tx.dispatchOrderU.findFirst({
        where: {
          DOUNro: dispatchOrder.DOGNro,
          DOUOrganizacionId: organizacionId,
          DOUInvcaruniId: item.DOUInvcaruniId,
          DOULote: item.DOULote,
        },
      });

      if (existingDuplicateItem) {
        throw new Error(
          `This product with lot ${item.DOULote} is already used in this order. Please select a different lot.`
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
          KLOrganizacionId: organizacionId,
        },
      });

      if (!kardexLote) {
        throw new Error(
          `Lot ${item.DOULote} not found for product ${producto.CKDescripcion}`
        );
      }

      // Calculate available stock considering reservations
      const reservedQty = await getReservedQuantityByLote(
        kardexLote.KLId,
        organizacionId,
        tx
      );
      const existenciaDisponible =
        Number(kardexLote.KLExistenciaFin) - reservedQty;
      if (item.DOUCantidad > existenciaDisponible) {
        throw new Error(
          `Insufficient stock in lot ${item.DOULote}. Available: ${existenciaDisponible}, Requested: ${item.DOUCantidad}`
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
        DOUCantidad: item.DOUCantidad,
        DOUVrBruto: Math.round(precioBruto),
        DOUVrNeto: Math.round(precioNeto),
        DOUVrUnitario: precioUnitario,
        DOUDescuento: descuento,
        DOUTieneImpuesto: item.DOUTieneImpuesto,
        DOUDetalle: "",
        DOUReservado: false,
        DOULote: item.DOULote,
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
      orderBy: [{ invcaruni: { CKDescripcion: "asc" } }, { DOULote: "asc" }],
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
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: dispatchOrderId,
        },
      },
      data: {
        DOGValorTotalNeto: valorTotalNeto,
        DOGValorTotalBruto: valorTotalBruto,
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
    DOULote?: number | null;
    DOUDetalle?: string;
    DOUReservar?: boolean;
  },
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
            `Discount ${nuevoDescuento}% exceeds maximum allowed ${producto.CKPorcenMargenTopeDesc}% for ${producto.CKDescripcion}`
          );
        }
      }
    }

    // 5. Obtener almacén
    const almacen = await obtenerAlmacenParaFactura(organizacionId, tx);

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
          nuevaCantidad
        );

        // 2. Buscar el lote original del item en la distribución
        const loteOriginal = itemActual.DOULote;
        if (!loteOriginal) {
          throw new Error("Item does not have a lot assigned");
        }

        const distribucionLoteOriginal = distribucionLotes.find(
          (d) => d.lote === loteOriginal
        );

        // 3. Si el lote original no está en la distribución, lanzar error
        if (!distribucionLoteOriginal) {
          throw new Error(
            `El lote ${loteOriginal} ya no tiene stock disponible. Por favor elimine el item y agregue uno nuevo.`
          );
        }

        // 4. Separar la distribución: lote original vs lotes adicionales
        const lotesAdicionales = distribucionLotes.filter(
          (d) => d.lote !== loteOriginal
        );

        // 5. Calcular valores financieros para el item original
        const productoTieneIva = Number(itemActual.invcaruni.CKIva) > 0;
        const cantidadItemOriginal = distribucionLoteOriginal.cantidad;

        const precioNetoOriginal = cantidadItemOriginal * nuevoPrecioUnitario;
        let subtotalBrutoOriginal = precioNetoOriginal;
        if (nuevoDescuento > 0) {
          const valorDescuento = nuevoPrecioUnitario * (nuevoDescuento / 100);
          const precioConDescuento = nuevoPrecioUnitario - valorDescuento;
          subtotalBrutoOriginal = cantidadItemOriginal * precioConDescuento;
        }
        let valorIvaOriginal = 0;
        if (productoTieneIva && nuevoTieneImpuesto) {
          valorIvaOriginal =
            subtotalBrutoOriginal * (Number(itemActual.invcaruni.CKIva) / 100);
        }
        const precioBrutoOriginal = subtotalBrutoOriginal + valorIvaOriginal;

        // 6. ACTUALIZAR el item original (NO eliminarlo)
        const itemActualizado = await tx.dispatchOrderU.update({
          where: { DOUId: itemId },
          data: {
            DOUCantidad: cantidadItemOriginal,
            DOUVrUnitario: nuevoPrecioUnitario,
            DOUDescuento: nuevoDescuento,
            DOUTieneImpuesto: nuevoTieneImpuesto,
            DOUDetalle: nuevoDetalle,
            DOUVrBruto: precioBrutoOriginal,
            DOUVrNeto: precioNetoOriginal,
            // Mantiene DOULote, DOUModoSalida, DOUReservado
          },
          include: { invcaruni: true },
        });

        // 7. CREAR items adicionales (si hay más lotes en la distribución)
        if (lotesAdicionales.length > 0) {
          const itemsAdicionalesData = lotesAdicionales.map(
            ({ lote, cantidad }) => {
              const precioNeto = cantidad * nuevoPrecioUnitario;
              let subtotalBruto = precioNeto;
              if (nuevoDescuento > 0) {
                const valorDescuento =
                  nuevoPrecioUnitario * (nuevoDescuento / 100);
                const precioConDescuento = nuevoPrecioUnitario - valorDescuento;
                subtotalBruto = cantidad * precioConDescuento;
              }
              let valorIva = 0;
              if (productoTieneIva && nuevoTieneImpuesto) {
                valorIva =
                  subtotalBruto * (Number(itemActual.invcaruni.CKIva) / 100);
              }
              const precioBruto = subtotalBruto + valorIva;

              return {
                DOUNro: dispatchOrder.DOGNro,
                DOUOrganizacionId: organizacionId,
                DOUInvcaruniId: itemActual.DOUInvcaruniId,
                DOUDispatchOrderGId: itemActual.DOUDispatchOrderGId,
                DOUCantidad: cantidad,
                DOUVrBruto: precioBruto,
                DOUVrNeto: precioNeto,
                DOUVrUnitario: nuevoPrecioUnitario,
                DOUDescuento: nuevoDescuento,
                DOUTieneImpuesto: nuevoTieneImpuesto,
                DOUDetalle: nuevoDetalle,
                DOUReservado: false, // Items adicionales nunca tienen reserva
                DOULote: lote,
                DOUModoSalida: "MANUAL" as const, // Items adicionales son MANUAL
                usuario,
              };
            }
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
              tx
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
                IRMotivo: "Reserva desactivada por usuario",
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
          ],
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
          where: {
            DOGOrganizacionId_DOGOrgSecuencia: {
              DOGOrganizacionId: organizacionId,
              DOGOrgSecuencia: dispatchOrderId,
            },
          },
          data: {
            DOGValorTotalNeto: valorTotalNeto,
            DOGValorTotalBruto: valorTotalBruto,
          },
        });

        // Retornar el item actualizado y los adicionales creados
        const itemsResultado = todosLosItems.filter(
          (item) =>
            item.DOUId === itemId ||
            (item.DOUInvcaruniId === itemActual.DOUInvcaruniId &&
              lotesAdicionales.some((l) => l.lote === item.DOULote))
        );

        return itemsResultado;
      } else {
        // No cambió cantidad, solo actualizar otros campos
        const productoTieneIva = Number(itemActual.invcaruni.CKIva) > 0;
        const cantidadActual = Number(itemActual.DOUCantidad);

        // Recalcular valores financieros
        const precioNeto = cantidadActual * nuevoPrecioUnitario;

        let subtotalBruto = precioNeto;
        if (nuevoDescuento > 0) {
          const valorDescuento = nuevoPrecioUnitario * (nuevoDescuento / 100);
          const precioConDescuento = nuevoPrecioUnitario - valorDescuento;
          subtotalBruto = cantidadActual * precioConDescuento;
        }

        let valorIva = 0;
        if (productoTieneIva && nuevoTieneImpuesto) {
          valorIva = subtotalBruto * (Number(itemActual.invcaruni.CKIva) / 100);
        }

        const precioBruto = subtotalBruto + valorIva;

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
            DOUVrBruto: precioBruto,
            DOUVrNeto: precioNeto,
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
                IRMotivo: "Reserva desactivada por usuario",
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
              tx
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
          ],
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
          where: {
            DOGOrganizacionId_DOGOrgSecuencia: {
              DOGOrganizacionId: organizacionId,
              DOGOrgSecuencia: dispatchOrderId,
            },
          },
          data: {
            DOGValorTotalNeto: valorTotalNeto,
            DOGValorTotalBruto: valorTotalBruto,
          },
        });

        return [itemActualizado];
      }
    } else {
      // Modo manual: validar lotes
      const loteAValidar = nuevoLote ?? itemActual.DOULote;

      if (!loteAValidar) {
        throw new Error(
          "Item does not have a lot assigned and lot is required for manual mode"
        );
      }

      // Check for duplicate product+lot if the lot is being changed
      if (
        updateData.DOULote !== undefined &&
        updateData.DOULote !== itemActual.DOULote
      ) {
        const existingDuplicateItem = await tx.dispatchOrderU.findFirst({
          where: {
            DOUNro: dispatchOrder.DOGNro,
            DOUOrganizacionId: organizacionId,
            DOUInvcaruniId: itemActual.DOUInvcaruniId,
            DOULote: updateData.DOULote,
            NOT: {
              DOUId: itemId, // Exclude current item
            },
          },
        });

        if (existingDuplicateItem) {
          throw new Error(
            `This product with lot ${updateData.DOULote} is already used in this order. Please select a different lot.`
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

      const kardexLote = await tx.kardexLote.findFirst({
        where: {
          KLKardexId: kardex.KId,
          KLLote: loteAValidar,
          KLOrganizacionId: organizacionId,
        },
      });

      if (!kardexLote) {
        throw new Error(
          `Lot ${loteAValidar} not found for product ${itemActual.invcaruni.CKDescripcion}`
        );
      }

      // Calculate available stock considering reservations (exclude current item's reservation)
      const reservedQty = await getReservedQuantityByLote(
        kardexLote.KLId,
        organizacionId,
        tx,
        itemActual.DOUId // exclude this item's reservation
      );
      const existenciaDisponible =
        Number(kardexLote.KLExistenciaFin) - reservedQty;
      if (nuevaCantidad > existenciaDisponible) {
        throw new Error(
          `Insufficient stock in lot ${loteAValidar}. Available: ${existenciaDisponible}, Requested: ${nuevaCantidad}`
        );
      }

      // Recalcular valores financieros
      const productoTieneIva = Number(itemActual.invcaruni.CKIva) > 0;
      const precioNeto = nuevaCantidad * nuevoPrecioUnitario;

      let subtotalBruto = precioNeto;
      if (nuevoDescuento > 0) {
        const valorDescuento = nuevoPrecioUnitario * (nuevoDescuento / 100);
        const precioConDescuento = nuevoPrecioUnitario - valorDescuento;
        subtotalBruto = nuevaCantidad * precioConDescuento;
      }

      let valorIva = 0;
      if (productoTieneIva && nuevoTieneImpuesto) {
        valorIva = subtotalBruto * (Number(itemActual.invcaruni.CKIva) / 100);
      }

      const precioBruto = subtotalBruto + valorIva;

      // Preparar datos de actualización
      const updateDataFinal: any = {
        DOUCantidad: nuevaCantidad,
        DOUVrUnitario: nuevoPrecioUnitario,
        DOUDescuento: nuevoDescuento,
        DOUTieneImpuesto: nuevoTieneImpuesto,
        DOUDetalle: nuevoDetalle,
        DOUVrBruto: precioBruto,
        DOUVrNeto: precioNeto,
      };

      // En modo MANUAL, siempre preservar el lote (usar nuevoLote que ya tiene el valor correcto)
      // nuevoLote se calcula en la línea 1463-1466: usa updateData.DOULote si existe, sino itemActual.DOULote
      updateDataFinal.DOULote = nuevoLote;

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
                IRMotivo: "Lote cambiado",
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
              tx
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
                itemId
              );
              const existenciaDisponible =
                Number(kardexLote.KLExistenciaFin) - reservedQty;

              if (nuevaCantidad > existenciaDisponible) {
                throw new Error(
                  `Insufficient available stock for reservation update. Available: ${existenciaDisponible}, Requested: ${nuevaCantidad}`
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
            tx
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
        orderBy: [{ invcaruni: { CKDescripcion: "asc" } }, { DOULote: "asc" }],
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
        where: {
          DOGOrganizacionId_DOGOrgSecuencia: {
            DOGOrganizacionId: organizacionId,
            DOGOrgSecuencia: dispatchOrderId,
          },
        },
        data: {
          DOGValorTotalNeto: valorTotalNeto,
          DOGValorTotalBruto: valorTotalBruto,
        },
      });

      return [itemActualizado];
    }
  });
};

/**
 * Elimina un item específico de una dispatch order
 */
export const deleteDispatchOrderItem = async (
  dispatchOrderId: number,
  itemId: number,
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
      orderBy: [{ invcaruni: { CKDescripcion: "asc" } }, { DOULote: "asc" }],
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
      where: {
        DOGOrganizacionId_DOGOrgSecuencia: {
          DOGOrganizacionId: organizacionId,
          DOGOrgSecuencia: dispatchOrderId,
        },
      },
      data: {
        DOGValorTotalNeto: valorTotalNeto,
        DOGValorTotalBruto: valorTotalBruto,
      },
    });
  });
};

/**
 * Elimina una dispatch order en estado DRAFT
 */
export const deleteDispatchOrder = async (
  id: number,
  organizacionId: string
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
