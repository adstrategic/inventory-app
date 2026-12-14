import {
  Prisma,
  EstadoPayableInvoice,
  EstadoPurchaseOrder,
  TipoPurchaseOrder,
} from "../../generated/prisma/client.js";
import { prisma } from "../../core/db.js";
import type {
  ListPurchaseOrdersQuery,
  CrearPurchaseOrderHeaderDto,
  ActualizarPurchaseOrderDto,
  AgregarPurchaseOrderItemDto,
  ActualizarPurchaseOrderItemDto,
  VoidPurchaseOrderDto,
} from "./purchase-order.validator.js";
import {
  getVoidBlockerMessage,
  lockPurchaseOrder,
  lockPurchaseOrderById,
} from "./purchase-order.void.js";
import {
  getNextMainNumber,
  getNextSecondaryNumber,
} from "./purchase-order.numbering.js";
import {
  EntityNotFoundError,
  EntityValidationError,
} from "../../errors/EntityErrors.js";
import { outboxProcessQueue } from "../../queue/queues.js";
import { outboxEmailPayload } from "../../utils/outbox-email-payload.js";

interface ListPurchaseOrdersOptions extends ListPurchaseOrdersQuery {
  organizationId: string;
  limit: number;
}

const headerInclude = {
  mproved: {
    include: { ciudad: { include: { estado: { include: { pais: true } } } } },
  },
  ciudad: {
    include: { estado: { include: { pais: true } } },
  },
  parent: true,
  // Secondary orders (freight, customs...) attached to this MAIN order.
  children: {
    include: {
      purchaseOrderU: { orderBy: { POUNro: "asc" as const } },
    },
    orderBy: { POGNro: "asc" as const },
  },
  purchaseOrderU: {
    include: {
      invcaruni: { include: { unidadDeMedida: true } },
      catalogoGastos: true,
      // What each line was billed at: drives the "agreed vs invoiced" note in
      // the system and the per-price rows of the PDF.
      payableInvoiceU: {
        where: {
          payableInvoice: { PIGEstado: { not: EstadoPayableInvoice.VOIDED } },
        },
        select: {
          PIUId: true,
          PIUCantidadRecibida: true,
          PIUVrUnitario: true,
          PIUVrNeto: true,
          payableInvoice: {
            select: { PIGNro: true, PIGOrgSecuencia: true },
          },
        },
        orderBy: { PIUId: "asc" as const },
      },
    },
    orderBy: { POUNro: "asc" as const },
  },
  payableInvoices: true,
  packageLists: {
    include: {
      packageListU: true,
      payableInvoice: {
        select: { PIGId: true, PIGNro: true, PIGOrgSecuencia: true },
      },
    },
    orderBy: { PLGFechaRecepcion: "asc" as const },
  },
} satisfies Prisma.PurchaseOrderGInclude;

// ===== LISTADO Y CONSULTA =====

export const listPurchaseOrders = async (
  options: ListPurchaseOrdersOptions,
) => {
  const {
    page,
    limit,
    search,
    estado,
    estadoExcluido,
    tipo,
    proveedorId,
    fechaDesde,
    fechaHasta,
    organizationId,
  } = options;

  const skip = (page - 1) * limit;

  const where: Prisma.PurchaseOrderGWhereInput = {
    POGOrganizationId: organizationId,
  };

  // An explicit status wins over an exclusion when both are supplied.
  if (estado) {
    where.POGEstado = estado;
  } else if (estadoExcluido) {
    where.POGEstado = { not: estadoExcluido };
  }
  if (tipo) where.POGTipo = tipo;
  if (proveedorId) where.POGProveedorId = proveedorId;

  if (fechaDesde || fechaHasta) {
    where.POGFechaCreado = {};
    if (fechaDesde) where.POGFechaCreado.gte = fechaDesde;
    if (fechaHasta) where.POGFechaCreado.lte = fechaHasta;
  }

  if (search) {
    const searchNumber = parseInt(search);
    const isNumber = !isNaN(searchNumber);
    where.OR = [
      { mproved: { MPDescripcion: { contains: search, mode: "insensitive" } } },
      ...(isNumber ? [{ POGNro: searchNumber }] : []),
    ];
  }

  const [purchaseOrders, total] = await prisma.$transaction([
    prisma.purchaseOrderG.findMany({
      where,
      skip,
      take: limit,
      orderBy: { POGFechaCreado: "desc" },
      include: {
        mproved: true,
        parent: true,
        purchaseOrderU: true,
        payableInvoices: true,
        packageLists: {
          select: { PLGId: true, PLGEstado: true },
        },
      },
    }),
    prisma.purchaseOrderG.count({ where }),
  ]);

  return { purchaseOrders, total };
};

export const getPurchaseOrderBySecuencia = async (
  orgSecuencia: number,
  organizationId: string,
) => {
  const purchaseOrder = await prisma.purchaseOrderG.findUnique({
    where: {
      POGOrganizationId_POGOrgSecuencia: {
        POGOrganizationId: organizationId,
        POGOrgSecuencia: orgSecuencia,
      },
    },
    include: headerInclude,
  });

  if (!purchaseOrder) {
    throw new EntityNotFoundError("Purchase order not found");
  }

  return purchaseOrder;
};

/** Next MAIN number; secondaries are numbered after their main order. */
export const getSiguienteNumeroPurchaseOrder = async (
  organizationId: string,
) => getNextMainNumber(prisma, organizationId);

/**
 * Lists issued MAIN purchase orders, used to populate the parent selector
 * when creating a SECONDARY purchase order.
 */
export const listMainPurchaseOrders = async (
  organizationId: string,
  search?: string,
) => {
  const where: Prisma.PurchaseOrderGWhereInput = {
    POGOrganizationId: organizationId,
    POGTipo: TipoPurchaseOrder.MAIN,
    POGEstado: { not: EstadoPurchaseOrder.VOIDED },
  };

  if (search) {
    const searchNumber = parseInt(search);
    const isNumber = !isNaN(searchNumber);
    where.OR = [
      { mproved: { MPDescripcion: { contains: search, mode: "insensitive" } } },
      ...(isNumber ? [{ POGNro: searchNumber }] : []),
    ];
  }

  return prisma.purchaseOrderG.findMany({
    where,
    orderBy: { POGNro: "desc" },
    take: 20,
    include: { mproved: true },
  });
};

// ===== CREACIÓN DE HEADER =====

export const crearPurchaseOrderHeader = async (
  data: CrearPurchaseOrderHeaderDto,
  organizationId: string,
  usuario: string,
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Validar proveedor
    const proveedor = await tx.mproved.findUnique({
      where: { MPId: data.POGProveedorId },
    });
    if (!proveedor || proveedor.MPOrganizationId !== organizationId) {
      throw new EntityNotFoundError(
        "Supplier not found or does not belong to organization",
      );
    }

    // 2. Validar parent (solo para SECONDARY) — debe ser una MAIN existente
    const parent =
      data.POGTipo === TipoPurchaseOrder.SECONDARY
        ? await loadValidParent(
            tx,
            data.POGParentPurchaseOrderId ?? null,
            organizationId,
          )
        : null;

    // 3. Siguiente secuencia / número. MAIN orders keep their own consecutive;
    //    a SECONDARY is numbered after its MAIN (1389 → 13891, 13892, …).
    const ultimo = await tx.purchaseOrderG.findFirst({
      where: { POGOrganizationId: organizationId },
      orderBy: { POGOrgSecuencia: "desc" },
    });
    const siguienteSecuencia = (ultimo?.POGOrgSecuencia || 0) + 1;
    const siguienteNro = parent
      ? await getNextSecondaryNumber(tx, parent)
      : await getNextMainNumber(tx, organizationId);

    const purchaseOrder = await tx.purchaseOrderG.create({
      data: {
        POGOrganizationId: organizationId,
        POGProveedorId: data.POGProveedorId,
        POGCiudadId: data.POGCiudadId ?? proveedor.MPCiudadId,
        POGNro: siguienteNro,
        POGOrgSecuencia: siguienteSecuencia,
        POGTipo: data.POGTipo,
        POGParentPurchaseOrderId: parent?.POGId ?? null,
        POGEstado: EstadoPurchaseOrder.DRAFT,
        POGFechaCreado: data.POGFechaCreado,
        // Email por defecto del proveedor, editable por PO
        POGCorreo1: data.POGCorreo1 || proveedor.MPCorreo1,
        POGCorreo2: data.POGCorreo2 || proveedor.MPCorreo2 || null,
        POGTelefono1: data.POGTelefono1 || proveedor.MPTelefono1 || null,
        POGContacto: data.POGContacto || null,
        POGObservaciones: data.POGObservaciones || null,
        POGFechaEnvio: data.POGFechaEnvio || null,
        POGTerminosPago: data.POGTerminosPago || null,
        POGTerminoVenta: data.POGTerminoVenta || null,
        POGTerminosNegociacion: data.POGTerminosNegociacion || null,
        usuario,
      },
      include: headerInclude,
    });

    return purchaseOrder;
  });
};

/**
 * Locks and returns the MAIN order a secondary is attached to. It must exist,
 * belong to the organization and not be voided.
 */
const loadValidParent = async (
  tx: Prisma.TransactionClient,
  parentId: number | null,
  organizationId: string,
) => {
  if (!parentId) {
    throw new EntityValidationError(
      "A secondary purchase order requires a main purchase order",
    );
  }
  await lockPurchaseOrderById(tx, parentId);
  const parent = await tx.purchaseOrderG.findUnique({
    where: { POGId: parentId },
  });
  if (
    !parent ||
    parent.POGOrganizationId !== organizationId ||
    parent.POGTipo !== TipoPurchaseOrder.MAIN ||
    parent.POGEstado === EstadoPurchaseOrder.VOIDED
  ) {
    throw new EntityValidationError(
      "The selected main purchase order is invalid",
    );
  }
  return parent;
};

/** A secondary order can't be attached to, or issued under, a voided order. */
const assertParentNotVoided = async (
  tx: Prisma.TransactionClient,
  parentId: number,
) => {
  await lockPurchaseOrderById(tx, parentId);
  const parent = await tx.purchaseOrderG.findUnique({
    where: { POGId: parentId },
    select: { POGEstado: true },
  });
  if (parent?.POGEstado === EstadoPurchaseOrder.VOIDED) {
    throw new EntityValidationError("The main purchase order is voided");
  }
};

// ===== ACTUALIZACIÓN DE HEADER =====

export const updatePurchaseOrder = async (
  secuencia: number,
  data: ActualizarPurchaseOrderDto,
  organizationId: string,
) => {
  return prisma.$transaction(async (tx) => {
    const purchaseOrder = await tx.purchaseOrderG.findUnique({
      where: {
        POGOrganizationId_POGOrgSecuencia: {
          POGOrganizationId: organizationId,
          POGOrgSecuencia: secuencia,
        },
      },
    });
    if (!purchaseOrder) {
      throw new EntityNotFoundError("Purchase order not found");
    }
    if (purchaseOrder.POGEstado !== EstadoPurchaseOrder.DRAFT) {
      throw new EntityValidationError(
        "Only draft purchase orders can be updated",
      );
    }

    const { POGTipo, POGParentPurchaseOrderId, ...rest } = data;
    const tipo = POGTipo ?? purchaseOrder.POGTipo;
    const parentId =
      tipo === TipoPurchaseOrder.SECONDARY
        ? (POGParentPurchaseOrderId ?? purchaseOrder.POGParentPurchaseOrderId)
        : null;

    // The number depends on the type and on the parent: renumber the draft
    // when either changes.
    let POGNro = purchaseOrder.POGNro;
    if (
      tipo !== purchaseOrder.POGTipo ||
      parentId !== purchaseOrder.POGParentPurchaseOrderId
    ) {
      if (tipo === TipoPurchaseOrder.MAIN) {
        POGNro = await getNextMainNumber(tx, organizationId);
      } else {
        if (purchaseOrder.POGTipo === TipoPurchaseOrder.MAIN) {
          const children = await tx.purchaseOrderG.count({
            where: { POGParentPurchaseOrderId: purchaseOrder.POGId },
          });
          if (children > 0) {
            throw new EntityValidationError(
              "This purchase order has secondary purchase orders and cannot become secondary",
            );
          }
        }
        const parent = await loadValidParent(tx, parentId, organizationId);
        POGNro = await getNextSecondaryNumber(tx, parent);
      }
    }

    return tx.purchaseOrderG.update({
      where: { POGId: purchaseOrder.POGId },
      data: {
        ...rest,
        POGTipo: tipo,
        POGParentPurchaseOrderId: parentId,
        POGNro,
      },
      include: headerInclude,
    });
  });
};

export const deletePurchaseOrder = async (
  secuencia: number,
  organizationId: string,
) => {
  const purchaseOrder = await prisma.purchaseOrderG.findUnique({
    where: {
      POGOrganizationId_POGOrgSecuencia: {
        POGOrganizationId: organizationId,
        POGOrgSecuencia: secuencia,
      },
    },
  });
  if (!purchaseOrder) {
    throw new EntityNotFoundError("Purchase order not found");
  }
  if (purchaseOrder.POGEstado !== EstadoPurchaseOrder.DRAFT) {
    throw new EntityValidationError(
      "Only draft purchase orders can be deleted",
    );
  }
  await prisma.purchaseOrderG.delete({ where: { POGId: purchaseOrder.POGId } });
};

// ===== ITEMS =====

/**
 * Loads a purchase order whose items may still be modified: DRAFT always, and
 * ISSUED only while no package list has been registered (received goods
 * reference PO lines, so items are locked after the first reception). Edits on
 * an ISSUED order must be followed by a re-issue to notify the supplier.
 */
const loadEditablePurchaseOrder = async (
  tx: Prisma.TransactionClient,
  secuencia: number,
  organizationId: string,
) => {
  await lockPurchaseOrder(tx, organizationId, secuencia);
  const purchaseOrder = await tx.purchaseOrderG.findUnique({
    where: {
      POGOrganizationId_POGOrgSecuencia: {
        POGOrganizationId: organizationId,
        POGOrgSecuencia: secuencia,
      },
    },
    include: { packageLists: { select: { PLGId: true } } },
  });
  if (!purchaseOrder) {
    throw new EntityNotFoundError("Purchase order not found");
  }
  if (
    purchaseOrder.POGEstado !== EstadoPurchaseOrder.DRAFT &&
    purchaseOrder.POGEstado !== EstadoPurchaseOrder.ISSUED
  ) {
    throw new EntityValidationError(
      "Items can only be modified on draft or issued purchase orders",
    );
  }
  if (
    purchaseOrder.POGEstado === EstadoPurchaseOrder.ISSUED &&
    purchaseOrder.packageLists.length > 0
  ) {
    throw new EntityValidationError(
      "Items cannot be modified after a package list has been registered",
    );
  }
  return purchaseOrder;
};

export const agregarPurchaseOrderItem = async (
  secuencia: number,
  data: AgregarPurchaseOrderItemDto,
  organizationId: string,
  usuario: string,
) => {
  return prisma.$transaction(async (tx) => {
    const purchaseOrder = await loadEditablePurchaseOrder(
      tx,
      secuencia,
      organizationId,
    );

    // MAIN orders only accept catalog products; SECONDARY only service lines.
    if (purchaseOrder.POGTipo === TipoPurchaseOrder.MAIN) {
      if (!data.POUInvcaruniId) {
        throw new EntityValidationError(
          "Main purchase orders require a catalog product",
        );
      }
      const producto = await tx.invcaruni.findFirst({
        where: { CKId: data.POUInvcaruniId, CKOrganizationId: organizationId },
      });
      if (!producto) {
        throw new EntityNotFoundError("Product not found");
      }
    } else {
      if (data.POUInvcaruniId) {
        throw new EntityValidationError(
          "Secondary purchase orders only accept service lines",
        );
      }
      // SECONDARY lines may reference an expense-catalog item.
      if (data.POUCatalogoGastosId) {
        const gasto = await tx.catalogoGastos.findFirst({
          where: {
            CGId: data.POUCatalogoGastosId,
            CGOrganizationId: organizationId,
          },
        });
        if (!gasto) {
          throw new EntityNotFoundError("Expense catalog item not found");
        }
      }
    }

    const lastItem = await tx.purchaseOrderU.findFirst({
      where: { POUPurchaseOrderGId: purchaseOrder.POGId },
      orderBy: { POUNro: "desc" },
    });
    const nro = (lastItem?.POUNro || 0) + 1;

    await tx.purchaseOrderU.create({
      data: {
        POUOrganizationId: organizationId,
        POUPurchaseOrderGId: purchaseOrder.POGId,
        POUInvcaruniId: data.POUInvcaruniId ?? null,
        POUCatalogoGastosId: data.POUCatalogoGastosId ?? null,
        POUNro: nro,
        POUDescripcion: data.POUDescripcion || "",
        POUCantidad: data.POUCantidad ?? null,
        POUValorUnitario: data.POUValorUnitario ?? null,
        usuario,
      },
    });

    return tx.purchaseOrderU.findMany({
      where: { POUPurchaseOrderGId: purchaseOrder.POGId },
      include: {
        invcaruni: { include: { unidadDeMedida: true } },
        catalogoGastos: true,
      },
      orderBy: { POUNro: "asc" },
    });
  });
};

export const actualizarPurchaseOrderItem = async (
  secuencia: number,
  itemId: number,
  data: ActualizarPurchaseOrderItemDto,
  organizationId: string,
) => {
  return prisma.$transaction(async (tx) => {
    const purchaseOrder = await loadEditablePurchaseOrder(
      tx,
      secuencia,
      organizationId,
    );

    const item = await tx.purchaseOrderU.findFirst({
      where: {
        POUId: itemId,
        POUPurchaseOrderGId: purchaseOrder.POGId,
      },
    });
    if (!item) {
      throw new EntityNotFoundError("Item not found");
    }

    await tx.purchaseOrderU.update({
      where: { POUId: itemId },
      data: {
        ...(data.POUInvcaruniId !== undefined
          ? { POUInvcaruniId: data.POUInvcaruniId }
          : {}),
        ...(data.POUCatalogoGastosId !== undefined
          ? { POUCatalogoGastosId: data.POUCatalogoGastosId }
          : {}),
        ...(data.POUDescripcion !== undefined
          ? { POUDescripcion: data.POUDescripcion }
          : {}),
        ...(data.POUCantidad !== undefined
          ? { POUCantidad: data.POUCantidad }
          : {}),
        ...(data.POUValorUnitario !== undefined
          ? { POUValorUnitario: data.POUValorUnitario }
          : {}),
      },
    });

    return tx.purchaseOrderU.findMany({
      where: { POUPurchaseOrderGId: purchaseOrder.POGId },
      include: {
        invcaruni: { include: { unidadDeMedida: true } },
        catalogoGastos: true,
      },
      orderBy: { POUNro: "asc" },
    });
  });
};

export const eliminarPurchaseOrderItem = async (
  secuencia: number,
  itemId: number,
  organizationId: string,
) => {
  return prisma.$transaction(async (tx) => {
    const purchaseOrder = await loadEditablePurchaseOrder(
      tx,
      secuencia,
      organizationId,
    );
    const item = await tx.purchaseOrderU.findFirst({
      where: { POUId: itemId, POUPurchaseOrderGId: purchaseOrder.POGId },
    });
    if (!item) {
      throw new EntityNotFoundError("Item not found");
    }
    await tx.purchaseOrderU.delete({ where: { POUId: itemId } });

    return tx.purchaseOrderU.findMany({
      where: { POUPurchaseOrderGId: purchaseOrder.POGId },
      include: {
        invcaruni: { include: { unidadDeMedida: true } },
        catalogoGastos: true,
      },
      orderBy: { POUNro: "asc" },
    });
  });
};

// ===== EMISIÓN (ISSUE) =====

/**
 * Issues a purchase order (DRAFT -> ISSUED) and queues PDF generation + supplier
 * email via the transactional outbox. Issuing does NOT touch inventory — that
 * happens when a package list is registered against this order, which enters
 * stock at the negotiated POUValorUnitario.
 */
export const issuePurchaseOrder = async (
  secuencia: number,
  organizationId: string,
  data: ActualizarPurchaseOrderDto,
  emails?: string[],
  sendEmail = true,
) => {
  const { purchaseOrderIssued, outboxEventId } = await prisma.$transaction(
    async (tx) => {
      const purchaseOrder = await tx.purchaseOrderG.findUnique({
        where: {
          POGOrganizationId_POGOrgSecuencia: {
            POGOrganizationId: organizationId,
            POGOrgSecuencia: secuencia,
          },
        },
        include: { purchaseOrderU: true },
      });

      if (!purchaseOrder) {
        throw new EntityNotFoundError("Purchase order not found");
      }
      if (purchaseOrder.POGEstado === EstadoPurchaseOrder.VOIDED) {
        throw new EntityValidationError("Purchase order is voided");
      }
      if (purchaseOrder.POGEstado !== EstadoPurchaseOrder.DRAFT) {
        throw new EntityValidationError("Purchase order is already issued");
      }
      if (
        !purchaseOrder.purchaseOrderU ||
        purchaseOrder.purchaseOrderU.length === 0
      ) {
        throw new EntityValidationError("Purchase order has no items");
      }
      if (
        purchaseOrder.POGTipo === TipoPurchaseOrder.SECONDARY &&
        !purchaseOrder.POGParentPurchaseOrderId
      ) {
        throw new EntityValidationError(
          "A secondary purchase order requires a main purchase order",
        );
      }

      const { POGTipo, POGParentPurchaseOrderId, ...headerOverrides } = data;
      if (purchaseOrder.POGParentPurchaseOrderId) {
        await assertParentNotVoided(tx, purchaseOrder.POGParentPurchaseOrderId);
      }

      const purchaseOrderIssued = await tx.purchaseOrderG.update({
        where: { POGId: purchaseOrder.POGId },
        data: {
          ...headerOverrides,
          POGEstado: EstadoPurchaseOrder.ISSUED,
          POGFechaEmision: new Date(),
        },
        include: headerInclude,
      });

      const outboxEvent = await tx.outboxEvent.create({
        data: {
          organizationId,
          eventType: "PURCHASE_ORDER_ISSUED",
          aggregateType: "PURCHASE_ORDER",
          aggregateId: purchaseOrderIssued.POGId,
          payload: {
            secuencia: purchaseOrderIssued.POGOrgSecuencia,
            nro: purchaseOrderIssued.POGNro,
            usuario: purchaseOrderIssued.usuario,
            organizationId,
            ...outboxEmailPayload(emails, sendEmail),
          },
          status: "PENDING",
          maxAttempts: 3,
        },
      });

      return { purchaseOrderIssued, outboxEventId: outboxEvent.id };
    },
  );

  outboxProcessQueue
    .add("process-purchase-order-issued", { eventId: outboxEventId })
    .catch((err) =>
      console.error(
        "[queue] Failed to enqueue PURCHASE_ORDER_ISSUED outbox event, cron will retry:",
        err,
      ),
    );

  return purchaseOrderIssued;
};

/**
 * Re-issues an already ISSUED purchase order: regenerates the PDF from the
 * CURRENT items and re-sends it to the supplier through the same outbox path
 * as the initial issue (a fresh PURCHASE_ORDER_ISSUED event — the worker's
 * email guard is per-event, so it always re-sends). Used after editing the
 * items of an issued order. POGFechaEmision is kept (it's a resend).
 */
export const reissuePurchaseOrder = async (
  secuencia: number,
  organizationId: string,
  emails?: string[],
  sendEmail = true,
) => {
  const { purchaseOrder, outboxEventId } = await prisma.$transaction(
    async (tx) => {
      const purchaseOrder = await tx.purchaseOrderG.findUnique({
        where: {
          POGOrganizationId_POGOrgSecuencia: {
            POGOrganizationId: organizationId,
            POGOrgSecuencia: secuencia,
          },
        },
        include: { purchaseOrderU: true },
      });

      if (!purchaseOrder) {
        throw new EntityNotFoundError("Purchase order not found");
      }
      if (purchaseOrder.POGEstado !== EstadoPurchaseOrder.ISSUED) {
        throw new EntityValidationError(
          "Only issued purchase orders can be re-issued",
        );
      }
      if (
        !purchaseOrder.purchaseOrderU ||
        purchaseOrder.purchaseOrderU.length === 0
      ) {
        throw new EntityValidationError("Purchase order has no items");
      }

      const outboxEvent = await tx.outboxEvent.create({
        data: {
          organizationId,
          eventType: "PURCHASE_ORDER_ISSUED",
          aggregateType: "PURCHASE_ORDER",
          aggregateId: purchaseOrder.POGId,
          payload: {
            secuencia: purchaseOrder.POGOrgSecuencia,
            nro: purchaseOrder.POGNro,
            usuario: purchaseOrder.usuario,
            organizationId,
            reissue: true,
            ...outboxEmailPayload(emails, sendEmail),
          },
          status: "PENDING",
          maxAttempts: 3,
        },
      });

      return { purchaseOrder, outboxEventId: outboxEvent.id };
    },
  );

  outboxProcessQueue
    .add("process-purchase-order-issued", { eventId: outboxEventId })
    .catch((err) =>
      console.error(
        "[queue] Failed to enqueue PURCHASE_ORDER_ISSUED (reissue) outbox event, cron will retry:",
        err,
      ),
    );

  return getPurchaseOrderBySecuencia(
    purchaseOrder.POGOrgSecuencia,
    organizationId,
  );
};

// ===== ANULACIÓN (VOID) =====

/**
 * Voids an ISSUED purchase order (final). Refused while anything still depends
 * on it. When the user asks for it, the supplier email goes through the outbox
 * with the message they wrote; otherwise nothing is sent.
 */
export const voidPurchaseOrder = async (
  secuencia: number,
  organizationId: string,
  { sendEmail, emails, message }: VoidPurchaseOrderDto,
) => {
  const outboxEventId = await prisma.$transaction(async (tx) => {
    await lockPurchaseOrder(tx, organizationId, secuencia);
    const purchaseOrder = await tx.purchaseOrderG.findUnique({
      where: {
        POGOrganizationId_POGOrgSecuencia: {
          POGOrganizationId: organizationId,
          POGOrgSecuencia: secuencia,
        },
      },
      include: {
        packageLists: { select: { PLGId: true } },
        children: {
          where: { POGEstado: { not: EstadoPurchaseOrder.VOIDED } },
          select: { POGNro: true },
          orderBy: { POGNro: "asc" },
        },
      },
    });

    if (!purchaseOrder) {
      throw new EntityNotFoundError("Purchase order not found");
    }
    if (purchaseOrder.POGEstado !== EstadoPurchaseOrder.ISSUED) {
      throw new EntityValidationError(
        "Only issued purchase orders can be voided",
      );
    }

    // SECONDARY invoices point at the order; MAIN ones are linked through the
    // traceability table.
    const payableInvoices = await tx.payableInvoiceG.findMany({
      where: {
        PIGOrganizationId: organizationId,
        PIGEstado: { not: EstadoPayableInvoice.VOIDED },
        OR: [
          { PIGPurchaseOrderGId: purchaseOrder.POGId },
          {
            purchaseOrders: {
              some: { PPOPurchaseOrderGId: purchaseOrder.POGId },
            },
          },
        ],
      },
      select: { PIGNro: true },
      orderBy: { PIGNro: "asc" },
    });

    const blocker = getVoidBlockerMessage({
      packageListCount: purchaseOrder.packageLists.length,
      payableInvoiceNumbers: payableInvoices.map((i) => i.PIGNro),
      secondaryOrderNumbers: purchaseOrder.children.map((c) => c.POGNro),
    });
    if (blocker) {
      throw new EntityValidationError(blocker);
    }

    await tx.purchaseOrderG.update({
      where: { POGId: purchaseOrder.POGId },
      data: { POGEstado: EstadoPurchaseOrder.VOIDED },
    });

    if (!sendEmail) return null;

    const outboxEvent = await tx.outboxEvent.create({
      data: {
        organizationId,
        eventType: "PURCHASE_ORDER_VOIDED",
        aggregateType: "PURCHASE_ORDER",
        aggregateId: purchaseOrder.POGId,
        payload: {
          secuencia: purchaseOrder.POGOrgSecuencia,
          nro: purchaseOrder.POGNro,
          organizationId,
          emails: emails ?? [],
          message: message ?? "",
        },
        status: "PENDING",
        maxAttempts: 3,
      },
    });
    return outboxEvent.id;
  });

  if (outboxEventId !== null) {
    outboxProcessQueue
      .add("process-purchase-order-voided", { eventId: outboxEventId })
      .catch((err) =>
        console.error(
          "[queue] Failed to enqueue PURCHASE_ORDER_VOIDED outbox event, cron will retry:",
          err,
        ),
      );
  }

  return getPurchaseOrderBySecuencia(secuencia, organizationId);
};
