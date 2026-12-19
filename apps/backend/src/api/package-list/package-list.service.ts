import {
  Prisma,
  EstadoPurchaseOrder,
  TipoPurchaseOrder,
} from "../../generated/prisma/client.js";
import { TipoPropositoMovkar } from "../../generated/prisma/enums.js";
import { prisma } from "../../core/db.js";
import {
  EntityNotFoundError,
  EntityValidationError,
} from "../../errors/EntityErrors.js";
import { lockPurchaseOrder } from "../purchase-order/purchase-order.void.js";
import { isOpenPriceTerm } from "../purchase-order/purchase-order.open-price.js";
import { crearMovimientoConTx } from "../movkar/movkar.service.js";
import {
  buildPeriodLabel,
  esPeriodoAbierto,
} from "../periodo/periodo.service.js";
import { validateReceptionDate } from "./reception-date.js";
import type { RegistrarPackageListDto } from "./package-list.validator.js";

const headerInclude = {
  purchaseOrderG: { include: { mproved: true } },
  payableInvoice: {
    select: { PIGId: true, PIGNro: true, PIGOrgSecuencia: true },
  },
  packageListU: {
    include: { invcaruni: { include: { unidadDeMedida: true } } },
    orderBy: { PLUNro: "asc" as const },
  },
} satisfies Prisma.PackageListGInclude;

// ===== HELPERS =====

/**
 * Resolves the inbound (entry) movement type configured for purchase orders.
 * Package-list receptions use it to create entries costed at the purchase
 * order's negotiated unit price; the payable invoice later confirms that price
 * or corrects it.
 */
export const obtenerTipoMovimientoCompra = async (
  organizationId: string,
  tx: Prisma.TransactionClient,
) => {
  const tipoMovimiento = await tx.tmovkar.findFirst({
    where: {
      TOrganizationId: organizationId,
      TProposito: TipoPropositoMovkar.PURCHASE_ORDER,
    },
  });

  if (!tipoMovimiento) {
    throw new Error(
      "No inbound movement type configured for purchase orders was found. Please configure a movement type with purpose PURCHASE_ORDER (TTipo=1).",
    );
  }

  return tipoMovimiento;
};

export const obtenerAlmacen = async (
  organizationId: string,
  tx: Prisma.TransactionClient,
) => {
  const almacen = await tx.almacen.findFirst({
    where: { ALOrganizationId: organizationId },
    orderBy: { ALOrgSecuencia: "asc" },
  });
  if (!almacen) {
    throw new Error(
      "No warehouse registered for the organization was found. Please register at least one warehouse.",
    );
  }
  return almacen;
};

// ===== LISTADO Y CONSULTA =====

export const getPackageListBySecuencia = async (
  orgSecuencia: number,
  organizationId: string,
) => {
  const packageList = await prisma.packageListG.findUnique({
    where: {
      PLGOrganizationId_PLGOrgSecuencia: {
        PLGOrganizationId: organizationId,
        PLGOrgSecuencia: orgSecuencia,
      },
    },
    include: headerInclude,
  });
  if (!packageList) {
    throw new EntityNotFoundError("Package list not found");
  }
  return packageList;
};

export const listPackageListsByPurchaseOrder = async (
  purchaseOrderSecuencia: number,
  organizationId: string,
) => {
  const purchaseOrder = await prisma.purchaseOrderG.findUnique({
    where: {
      POGOrganizationId_POGOrgSecuencia: {
        POGOrganizationId: organizationId,
        POGOrgSecuencia: purchaseOrderSecuencia,
      },
    },
    select: { POGId: true },
  });
  if (!purchaseOrder) {
    throw new EntityNotFoundError("Purchase order not found");
  }

  return prisma.packageListG.findMany({
    where: {
      PLGOrganizationId: organizationId,
      PLGPurchaseOrderGId: purchaseOrder.POGId,
    },
    include: headerInclude,
    orderBy: { PLGFechaRecepcion: "asc" },
  });
};

// ===== REGISTRO =====

/**
 * Registers a package list (physical reception) for an issued MAIN purchase
 * order. Each line creates a kardex entry costed at the purchase order's
 * negotiated unit price (POUValorUnitario), with lot = PO number and document =
 * package-list number, so the weighted average is correct from the moment stock
 * arrives. A PO can have many package lists; each is later covered by exactly
 * one payable invoice, which confirms that price or corrects it.
 */
export const registrarPackageList = async (
  purchaseOrderSecuencia: number,
  data: RegistrarPackageListDto,
  organizationId: string,
  usuario: string,
  mes: number,
  ano: number,
) => {
  return prisma.$transaction(async (tx) => {
    // 1. Load the purchase order (must be an ISSUED MAIN order).
    await lockPurchaseOrder(tx, organizationId, purchaseOrderSecuencia);
    const purchaseOrder = await tx.purchaseOrderG.findUnique({
      where: {
        POGOrganizationId_POGOrgSecuencia: {
          POGOrganizationId: organizationId,
          POGOrgSecuencia: purchaseOrderSecuencia,
        },
      },
      include: { purchaseOrderU: true },
    });
    if (!purchaseOrder) {
      throw new EntityNotFoundError("Purchase order not found");
    }
    if (purchaseOrder.POGTipo !== TipoPurchaseOrder.MAIN) {
      throw new EntityValidationError(
        "Package lists can only be registered for main purchase orders",
      );
    }
    if (purchaseOrder.POGEstado !== EstadoPurchaseOrder.ISSUED) {
      throw new EntityValidationError(
        "Package lists can only be registered for issued purchase orders",
      );
    }
    if (purchaseOrder.POGCiudadId == null) {
      throw new EntityValidationError(
        "The purchase order has no origin city; cannot register inventory entry. Set a city on the purchase order/supplier.",
      );
    }

    // 2. Guard the reception date. It is the only user-supplied date in the app
    //    that drives inventory, so it has to be pinned down here and not just in
    //    the form: the entries below post to the active period (mes/ano), which
    //    means a date outside that period would file stock under a month it did
    //    not arrive in — and a closed month can never be the active period, so
    //    this is also what keeps inventory out of closed months.
    if (!(await esPeriodoAbierto(organizationId, mes, ano))) {
      throw new EntityValidationError(
        `Period ${buildPeriodLabel(mes, ano)} is closed; inventory cannot be received into a closed month.`,
      );
    }
    const receptionDateError = validateReceptionDate({
      receptionDate: data.PLGFechaRecepcion,
      purchaseOrderDate:
        purchaseOrder.POGFechaEmision ?? purchaseOrder.POGFechaCreado,
      periodo: { mes, ano, label: buildPeriodLabel(mes, ano) },
      now: new Date(),
    });
    if (receptionDateError) {
      throw new EntityValidationError(receptionDateError);
    }

    // 3. Validate every line maps to a product line of this purchase order.
    //    Over-receiving is allowed: the package list records what physically
    //    arrived, even if it exceeds the ordered quantity.
    const itemsById = new Map(
      purchaseOrder.purchaseOrderU.map((item) => [item.POUId, item]),
    );
    const openPrice = isOpenPriceTerm(purchaseOrder.POGTerminosNegociacion);
    const lineas = data.lineas.map((line) => {
      const item = itemsById.get(line.POUId);
      if (!item) {
        throw new EntityValidationError(
          `Purchase order item ${line.POUId} does not belong to this purchase order`,
        );
      }
      if (!item.POUInvcaruniId) {
        throw new EntityValidationError(
          `Purchase order item "${item.POUDescripcion}" has no product; only product lines can be received`,
        );
      }
      // The reception is costed at the negotiated price, so it must exist.
      // Items of an ISSUED order stay editable until its first package list,
      // which is exactly the window in which to fix a missing price.
      // An OPEN PRICE order is the exception: there is no price to agree yet,
      // so the line enters at a temporary zero cost (see below) and its
      // payable invoice sets the real one.
      const vrUnitario = Number(item.POUValorUnitario ?? 0);
      const sinPrecio = !(vrUnitario > 0);
      if (sinPrecio && !openPrice) {
        throw new EntityValidationError(
          `Purchase order item "${item.POUDescripcion}" has no unit price; set the price on the purchase order before receiving`,
        );
      }
      return {
        line,
        item,
        invcaruniId: item.POUInvcaruniId,
        vrUnitario: sinPrecio ? 0 : vrUnitario,
        costoTemporalCero: sinPrecio,
      };
    });

    // 4. Sequence is org-wide auto-increment (internal ordering); the package
    //    list NUMBER is supplied by the user (it matches the physical document)
    //    and must stay unique per organization.
    const ultimo = await tx.packageListG.findFirst({
      where: { PLGOrganizationId: organizationId },
      orderBy: { PLGOrgSecuencia: "desc" },
    });
    const siguienteSecuencia = (ultimo?.PLGOrgSecuencia || 0) + 1;
    const siguienteNro = data.PLGNro;
    const existente = await tx.packageListG.findFirst({
      // Case-insensitive: the number is transcribed from a physical document,
      // so "pl-01" and "PL-01" are the same document.
      where: {
        PLGOrganizationId: organizationId,
        PLGNro: { equals: siguienteNro, mode: "insensitive" },
      },
      select: { PLGId: true },
    });
    if (existente) {
      throw new EntityValidationError(
        `Package list number ${siguienteNro} already exists`,
      );
    }

    // 5. Movement type + warehouse for the costed entries.
    const tipoMovimientoCompra = await obtenerTipoMovimientoCompra(
      organizationId,
      tx,
    );
    const almacen = await obtenerAlmacen(organizationId, tx);

    // 6. Create the package list header.
    const packageList = await tx.packageListG.create({
      data: {
        PLGOrganizationId: organizationId,
        PLGPurchaseOrderGId: purchaseOrder.POGId,
        PLGNro: siguienteNro,
        PLGOrgSecuencia: siguienteSecuencia,
        PLGFechaRecepcion: data.PLGFechaRecepcion,
        PLGObservaciones: data.PLGObservaciones || null,
        usuario,
      },
    });

    // 7. Create the lines and their costed kardex entries.
    //    Lot = PO number, document = package-list number, so every reception
    //    gets its own KardexLote row. That lot is how a later-period invoice
    //    finds out how many of these units are still on hand.
    const loteRef = String(purchaseOrder.POGNro);
    const docRef = siguienteNro;

    let nro = 1;
    for (const {
      line,
      item,
      invcaruniId,
      vrUnitario,
      costoTemporalCero,
    } of lineas) {
      const movimiento = await crearMovimientoConTx(
        tx,
        {
          MVTipoMovimientoId: tipoMovimientoCompra.TId,
          MVCantidad: line.cantidad,
          MVProveedorId: purchaseOrder.POGProveedorId,
          MVClienteId: null,
          MVLote: loteRef,
          MVNroDocumento: docRef,
          MVFecha: data.PLGFechaRecepcion,
          // The negotiated price IS the inventory cost. procesarEntrada reads
          // MVCostoPrecio as the entry cost and recalculates the average.
          MVCostoPrecio: vrUnitario,
          MVDescuento: 0,
          MVImpuesto: 0,
          // Open price line with no price yet: a temporary zero-cost entry.
          // It stays out of the weighted average until the payable invoice
          // re-costs it (actualizarCostoEntradaConTx clears this flag), or a
          // later-period invoice books the difference as a CostVariance.
          MVEsCostoTemporalCero: costoTemporalCero,
          invcaruniId,
          almacenId: almacen.ALId,
          organizationId,
          ciudadId: purchaseOrder.POGCiudadId ?? undefined,
          mes,
          ano,
        } as any,
        usuario,
        false,
      );
      const movkarId = (movimiento as any)?.MVId ?? null;

      await tx.packageListU.create({
        data: {
          PLUOrganizationId: organizationId,
          PLUPackageListGId: packageList.PLGId,
          PLUPurchaseOrderUId: item.POUId,
          PLUInvcaruniId: invcaruniId,
          PLUNro: nro,
          PLUDescripcion: item.POUDescripcion,
          PLUCantidad: line.cantidad,
          PLUMovkarId: movkarId,
          usuario,
        },
      });
      nro += 1;
    }

    return tx.packageListG.findUnique({
      where: { PLGId: packageList.PLGId },
      include: headerInclude,
    });
  });
};
