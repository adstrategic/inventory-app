import {
  Prisma,
  EstadoDispatchOrder,
  EstadoFactura,
} from "../../generated/prisma/client";
import { prisma } from "../../core/db";
import {
  ActualizarSaldosFacturaDto,
  SaldosFacturaItemDto,
  ListSaldosFacturasQuery,
  CrearSaldosFacturaHeaderDto,
  AgregarSaldosFacturaItemDto,
} from "./saldos-facturas.validator";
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

interface ListSaldosFacturasOptions extends ListSaldosFacturasQuery {
  organizacionId: string;
  limit: number;
}

// ===== SERVICIOS DE LISTADO Y CONSULTA =====

/**
 * Lista todas las facturas con paginación y filtros
 */
export const listSaldosFacturas = async (
  options: ListSaldosFacturasOptions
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

  const where: Prisma.FacturagWhereInput = {
    FGOrganizacionId: organizacionId,
    FGFacturaDeSaldo: true,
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
export const getSaldosFacturaBySecuencia = async (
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

  if (!factura) {
    throw new EntityNotFoundError("Invoice not found");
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

// ===== CÁLCULOS DE TOTALES =====

/**
 * Calcula totales de factura según lógica COBOL
 * Basado en COBOL lines 631-670
 */
export const calculateInvoiceTotals = async (
  tx: Prisma.TransactionClient,
  items: SaldosFacturaItemDto[],
  organizacionId: string,
  isManual: boolean
): Promise<CalculatedTotals> => {
  const calculatedItems = [];
  let valorTotalNeto = 0;
  let valorTotalBruto = 0;

  // Collect all unique product IDs
  const productIds = [...new Set(items.map((item) => item.FUInvcaruniId))];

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
    const producto = productosMap.get(item.FUInvcaruniId);

    if (!producto) {
      throw new EntityNotFoundError(
        `Product with ID ${item.FUInvcaruniId} not found`
      );
    }

    // Always use DOUCantidad for both manual and automatic modes
    const cantidadProducto = item.FUCantidad;

    if (cantidadProducto === 0) {
      throw new EntityValidationError(
        `Quantity is required for product ${producto.CKDescripcion}`
      );
    }

    // Validar descuento contra tope permitido (COBOL lines 563-569)
    if (Number(producto.CKPorcenMargenTopeDesc) > 0) {
      if (item.FUDescuento > Number(producto.CKPorcenMargenTopeDesc)) {
        throw new EntityValidationError(
          `Discount ${item.FUDescuento}% exceeds maximum allowed ${producto.CKPorcenMargenTopeDesc}% for ${producto.CKDescripcion}`
        );
      }
    }

    let subtotalBrutoItem = cantidadProducto * item.FUVrUnitario;

    // Calcular descuento
    if (item.FUDescuento > 0) {
      const valorDescuento = item.FUVrUnitario * (item.FUDescuento / 100);

      // Determinar precio según tipo de pago (COBOL lines 366-369)
      let precio = item.FUVrUnitario - valorDescuento;
      subtotalBrutoItem = cantidadProducto * precio;
    }

    // Calcular precio sin IVA si el producto tiene IVA (COBOL lines 639-642)
    const productoTieneIva = Number(producto.CKIva) > 0;
    // Calcular IVA (COBOL lines 652-663)
    let valorIva = 0;
    if (productoTieneIva && item.FUTieneImpuesto) {
      valorIva = subtotalBrutoItem * (Number(producto.CKIva) / 100);
    }

    // Total del item
    const totalBrutoItem = subtotalBrutoItem + valorIva;

    calculatedItems.push({
      productoId: item.FUInvcaruniId,
      cantidad: cantidadProducto,
      precioNeto: item.FUVrUnitario * cantidadProducto,
      precioBruto: totalBrutoItem,
      precioUnitario: item.FUVrUnitario,
      descuento: item.FUDescuento,
      tieneIva: item.FUTieneImpuesto && productoTieneIva,
    });

    valorTotalNeto += item.FUVrUnitario * cantidadProducto;
    valorTotalBruto += totalBrutoItem;
  }

  return {
    facturau: calculatedItems,
    valorTotalNeto,
    valorTotalBruto,
  };
};

// ===== CREACIÓN Y ACTUALIZACIÓN =====

/**
 * Actualiza una factura en estado DRAFT
 */
export const updateSaldosFactura = async (
  id: number,
  data: ActualizarSaldosFacturaDto,
  organizacionId: string
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Buscar factura
    const factura = await tx.facturag.findUnique({
      where: {
        FGOrganizacionId_FGOrgSecuencia: {
          FGOrganizacionId: organizacionId,
          FGOrgSecuencia: id,
        },
      },
    });

    if (!factura) {
      throw new EntityNotFoundError("Invoice not found");
    }

    // 2. Validar que sea una factura de saldo
    if (!factura.FGFacturaDeSaldo) {
      throw new EntityValidationError("Can only update balance invoices");
    }

    const { ...updateHeaderData } = data;

    // 4. Actualizar header
    const facturaActualizada = await tx.facturag.update({
      where: {
        FGOrganizacionId_FGOrgSecuencia: {
          FGOrganizacionId: organizacionId,
          FGOrgSecuencia: id,
        },
      },
      data: updateHeaderData,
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
    });

    return facturaActualizada;
  });
};

// ===== NUEVAS FUNCIONES PARA PERSISTENCIA EN TIEMPO REAL =====

/**
 * Crea solo el encabezado (header) de una factura en estado DRAFT
 */
export const createSaldosFacturaHeader = async (
  data: CrearSaldosFacturaHeaderDto,
  organizacionId: string,
  usuario: string
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Validar que el cliente existe
    const cliente = await tx.cltemae.findUnique({
      where: { CId: data.FGClienteId },
    });
    if (!cliente || cliente.COrganizacionId !== organizacionId) {
      throw new EntityNotFoundError(
        "Customer not found or does not belong to organization"
      );
    }

    // 2. Validar vendedor
    const vendedor = await tx.vendedor.findUnique({
      where: { VId: data.FGVendedorId },
    });
    if (!vendedor || vendedor.VOrganizacionId !== organizacionId) {
      throw new EntityNotFoundError(
        "Vendor not found or does not belong to organization"
      );
    }

    // 3. Obtener siguiente secuencia
    const ultimoSecuencia = await tx.facturag.findFirst({
      where: { FGOrganizacionId: organizacionId },
      orderBy: { FGOrgSecuencia: "desc" },
    });
    const siguienteSecuencia = (ultimoSecuencia?.FGOrgSecuencia || 0) + 1;

    // 3. Crear factura header
    const factura = await tx.facturag.create({
      data: {
        FGOrganizacionId: organizacionId,
        FGNro: data.FGNro,
        FGOrgSecuencia: siguienteSecuencia,
        FGClienteId: data.FGClienteId,
        FGVendedorId: data.FGVendedorId,
        FGPurchaseOrder: data.FGPurchaseOrder,
        FGPago: data.FGPago,
        FGValorTotalNeto: data.FGValorTotal,
        FGValorTotalBruto: data.FGValorTotal,
        FGEstado: EstadoFactura.ACTIVE,
        FGFacturaDeSaldo: true,
        FGTelefono1: data.FGTelefono1,
        FGTelefono2: data.FGTelefono2 || null,
        FGCorreo1: data.FGCorreo1,
        FGCorreo2: data.FGCorreo2 || null,
        FGDireccionEntrega: data.FGDireccionEntrega,
        FGCiudadId: data.FGCiudadId,
        FGCondicion1: data.FGCondicion1 || null,
        FGCondicion2: data.FGCondicion2 || null,
        FGCondicion3: data.FGCondicion3 || null,
        FGFechaCreado: data.FGFechaCreado,
        FGFechaVencimiento: data.FGFechaVencimiento,
        usuario,
      },
      include: {
        cltemae: true,
        vendedor: true,
        facturau: true,
      },
    });

    return factura;
  });
};

/**
 * Agrega un item a una factura existente
 * Para facturas manuales: solo acepta 1 item del grupo 999, cantidad siempre es 1
 * No crea movimientos de inventario
 */
export const addSaldosFacturaItem = async (
  facturaSequence: number,
  item: AgregarSaldosFacturaItemDto,
  organizacionId: string,
  usuario: string
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Validar que la factura existe y está en DRAFT
    const factura = await tx.facturag.findUnique({
      where: {
        FGOrganizacionId_FGOrgSecuencia: {
          FGOrganizacionId: organizacionId,
          FGOrgSecuencia: facturaSequence,
        },
      },
      include: {
        facturau: true,
      },
    });

    if (!factura) {
      throw new EntityNotFoundError("Invoice not found");
    }

    if (!factura.FGFacturaDeSaldo) {
      throw new EntityValidationError("Can only add items to balance invoices");
    }

    // 2. Validar que el producto existe
    const producto = await tx.invcaruni.findFirst({
      where: {
        CKId: item.FUInvcaruniId,
        CKOrganizacionId: organizacionId,
      },
      include: {
        grupo: true,
      },
    });

    if (!producto) {
      throw new EntityNotFoundError("Product not found");
    }

    // TODO: Validar que el producto pertenezca al grupo 999
    // Esta validación se implementará después
    if (producto.grupo.GNro !== 999) {
      throw new FormFieldError<AgregarSaldosFacturaItemDto>({
        message: "Only products from group 999 are allowed for manual invoices",
        field: "FUInvcaruniId",
        code: "ERR_VALID",
      });
    }

    await tx.facturau.create({
      data: {
        FUFacturaId: factura.FGId,
        FUOrganizacionId: organizacionId,
        FUInvcaruniId: item.FUInvcaruniId,
        FUNro: factura.FGNro,
        FUCantidad: 1,
        FUVrNeto: item.FUVrUnitario,
        FUVrBruto: item.FUVrUnitario,
        FUVrUnitario: item.FUVrUnitario,
        FUDescuento: 0,
        FUDetalle: "",
        FUTieneImpuesto: false,
        FULote: 0,
        usuario,
      },
    });

    // await tx.facturag.update({
    //   where: {
    //     FGOrganizacionId_FGOrgSecuencia: {
    //       FGOrganizacionId: organizacionId,
    //       FGOrgSecuencia: facturaSequence,
    //     },
    //   },
    //   data: {
    //     FGValorTotalNeto: item.FUVrUnitario,
    //     FGValorTotalBruto: item.FUVrUnitario,
    //   },
    // });

    return factura;
  });
};

/**
 * Actualiza un item existente de una factura
 * Puede actualizar: precio unitario
 * Nota: La cantidad siempre es 1 para facturas manuales
 */
export const updateSaldosFacturaItem = async (
  facturaSequence: number,
  itemId: number,
  updateData: {
    FUVrUnitario: number;
  },
  organizacionId: string,
  usuario: string
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Validar factura
    const factura = await tx.facturag.findUnique({
      where: {
        FGOrganizacionId_FGOrgSecuencia: {
          FGOrganizacionId: organizacionId,
          FGOrgSecuencia: facturaSequence,
        },
      },
    });

    if (!factura) {
      throw new EntityNotFoundError("Invoice not found");
    }

    if (!factura.FGFacturaDeSaldo) {
      throw new EntityValidationError(
        "Can only update items in balance invoices"
      );
    }

    // 2. Obtener item actual
    const itemActual = await tx.facturau.findUnique({
      where: {
        FUId: itemId,
      },
      include: {
        invcaruni: true,
      },
    });

    if (!itemActual) {
      throw new EntityNotFoundError("Item not found");
    }

    if (
      itemActual.FUNro !== factura.FGNro ||
      itemActual.FUOrganizacionId !== organizacionId
    ) {
      throw new EntityValidationError("Item does not belong to this invoice");
    }

    // Actualizar item
    const itemActualizado = await tx.facturau.update({
      where: {
        FUId: itemId,
      },
      data: {
        FUVrUnitario: updateData.FUVrUnitario,
        FUVrNeto: updateData.FUVrUnitario,
        FUVrBruto: updateData.FUVrUnitario,
      },
      include: {
        invcaruni: true,
      },
    });

    // Recalcular totales
    // await tx.facturag.update({
    //   where: {
    //     FGOrganizacionId_FGOrgSecuencia: {
    //       FGOrganizacionId: organizacionId,
    //       FGOrgSecuencia: facturaSequence,
    //     },
    //   },
    //   data: {
    //     FGValorTotalNeto: itemActualizado.FUVrNeto,
    //     FGValorTotalBruto: itemActualizado.FUVrBruto,
    //   },
    // });

    return [itemActualizado];
  });
};

/**
 * Elimina un item específico de una factura
 */
export const deleteSaldosFacturaItem = async (
  facturaSequence: number,
  itemId: number,
  organizacionId: string
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Validar factura
    const factura = await tx.facturag.findUnique({
      where: {
        FGOrganizacionId_FGOrgSecuencia: {
          FGOrganizacionId: organizacionId,
          FGOrgSecuencia: facturaSequence,
        },
      },
    });

    if (!factura) {
      throw new EntityNotFoundError("Invoice not found");
    }

    if (!factura.FGFacturaDeSaldo) {
      throw new EntityValidationError(
        "Can only delete items from balance invoices"
      );
    }

    // 2. Validar item
    const item = await tx.facturau.findUnique({
      where: {
        FUId: itemId,
      },
    });

    if (!item) {
      throw new EntityNotFoundError("Item not found");
    }

    if (
      item.FUNro !== factura.FGNro ||
      item.FUOrganizacionId !== organizacionId
    ) {
      throw new EntityValidationError("Item does not belong to this invoice");
    }

    // 4. Eliminar item
    await tx.facturau.delete({
      where: {
        FUId: itemId,
      },
    });

    // 5. Recalcular totales
    // const todosLosItems = await tx.facturau.findMany({
    //   where: {
    //     FUNro: factura.FGNro,
    //     FUOrganizacionId: organizacionId,
    //   },
    //   include: { invcaruni: true },
    //   orderBy: [{ invcaruni: { CKDescripcion: "asc" } }, { FULote: "asc" }],
    // });

    // const valorTotalNeto = todosLosItems.reduce(
    //   (sum, item) => sum + Number(item.FUVrNeto),
    //   0
    // );
    // const valorTotalBruto = todosLosItems.reduce(
    //   (sum, item) => sum + Number(item.FUVrBruto),
    //   0
    // );

    // await tx.facturag.update({
    //   where: {
    //     FGOrganizacionId_FGOrgSecuencia: {
    //       FGOrganizacionId: organizacionId,
    //       FGOrgSecuencia: facturaSequence,
    //     },
    //   },
    //   data: {
    //     FGValorTotalNeto: valorTotalNeto,
    //     FGValorTotalBruto: valorTotalBruto,
    //   },
    // });
  });
};

/**
 * Elimina una dispatch order en estado DRAFT
 */
export const deleteSaldosFactura = async (
  id: number,
  organizacionId: string
) => {
  return prisma.$transaction(async (tx) => {
    const factura = await tx.facturag.findUnique({
      where: {
        FGOrganizacionId_FGOrgSecuencia: {
          FGOrganizacionId: organizacionId,
          FGOrgSecuencia: id,
        },
      },
    });

    if (!factura) {
      throw new EntityNotFoundError("Invoice not found");
    }

    if (!factura.FGFacturaDeSaldo) {
      throw new EntityValidationError("Can only delete balance invoices");
    }

    // Eliminar items primero
    await tx.facturau.deleteMany({
      where: {
        FUNro: factura.FGNro,
        FUOrganizacionId: organizacionId,
      },
    });

    // Eliminar factura
    await tx.facturag.delete({
      where: {
        FGOrganizacionId_FGOrgSecuencia: {
          FGOrganizacionId: organizacionId,
          FGOrgSecuencia: id,
        },
      },
    });
  });
};
