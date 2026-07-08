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
import { crearMovimientoConTx } from "../movkar/movkar.service.js";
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
 * Package-list receptions use it to create ZERO-COST entries; the real cost is
 * set later when the payable invoice re-costs them.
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
 * order. Each line creates a ZERO-COST kardex entry (MVEsCostoTemporalCero)
 * with lot = PO number and document = package-list number, adding stock
 * WITHOUT touching the weighted-average cost. A PO can have many package
 * lists; each is later costed by exactly one payable invoice.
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

    // 2. Validate every line maps to a product line of this purchase order.
    //    Over-receiving is allowed: the package list records what physically
    //    arrived, even if it exceeds the ordered quantity.
    const itemsById = new Map(
      purchaseOrder.purchaseOrderU.map((item) => [item.POUId, item]),
    );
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
      return { line, item, invcaruniId: item.POUInvcaruniId };
    });

    // 3. Sequence is org-wide auto-increment (internal ordering); the package
    //    list NUMBER is supplied by the user (it matches the physical document)
    //    and must stay unique per organization.
    const ultimo = await tx.packageListG.findFirst({
      where: { PLGOrganizationId: organizationId },
      orderBy: { PLGOrgSecuencia: "desc" },
    });
    const siguienteSecuencia = (ultimo?.PLGOrgSecuencia || 0) + 1;
    const siguienteNro = data.PLGNro;
    const existente = await tx.packageListG.findFirst({
      where: { PLGOrganizationId: organizationId, PLGNro: siguienteNro },
      select: { PLGId: true },
    });
    if (existente) {
      throw new EntityValidationError(
        `Package list number ${siguienteNro} already exists`,
      );
    }

    // 4. Movement type + warehouse for the zero-cost entries.
    const tipoMovimientoCompra = await obtenerTipoMovimientoCompra(
      organizationId,
      tx,
    );
    const almacen = await obtenerAlmacen(organizationId, tx);

    // 5. Create the package list header.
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

    // 6. Create the lines and their zero-cost kardex entries.
    //    Lot = PO number, document = package-list number, so every reception
    //    gets its own KardexLote row and stays individually re-costable.
    const loteRef = String(purchaseOrder.POGNro);
    const docRef = String(siguienteNro);

    let nro = 1;
    for (const { line, item, invcaruniId } of lineas) {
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
          MVCostoPrecio: 0,
          MVDescuento: 0,
          MVImpuesto: 0,
          MVEsCostoTemporalCero: true,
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
