import {
  EstadoFactura,
  EstadoPayableInvoice,
  TipoPurchaseOrder,
} from "../../generated/prisma/client.js";
import {
  MovCXPType,
  TipoPropositoMovkar,
} from "../../generated/prisma/enums.js";
import { prisma } from "../../core/db.js";
import { EntityValidationError } from "../../errors/EntityErrors.js";
import { getPurchaseOrderBySecuencia } from "../purchase-order/purchase-order.service.js";
import { getPayableInvoicesByPurchaseOrder } from "../payable-invoice/payable-invoice.service.js";
import { computeBoxesLeftToArrive } from "./compute-boxes-left-to-arrive.js";
import {
  computeInventorySubtotal,
  type UninvoicedReceptionCost,
} from "./compute-inventory-subtotal.js";
import { sumNotesByInvoice } from "./sum-notes-by-invoice.js";

export { computeBoxesLeftToArrive } from "./compute-boxes-left-to-arrive.js";

// ===== TIPOS =====

export interface LiquidationLine {
  amount: number;
  label: string;
}

export interface LiquidationSalesRow {
  amount: number;
  invoiceNumber: string;
}

export interface LiquidationData {
  /** Earliest package-list reception of the purchase order; null when none. */
  arrivalDate: Date | null;
  /** Physical boxes still in stock for the lot; 0 means fully liquidated. */
  boxesLeft: number;
  /**
   * Boxes still expected on the PO: max(0, Σ ordered − Σ arrived). Over-receive
   * clamps to 0 rather than going negative.
   */
  boxesLeftToArrive: number;
  expenses: LiquidationLine[];
  expensesSubtotal: number;
  /** Total sales - total expenses. */
  grandTotal: number;
  inventorySubtotal: number;
  /**
   * The subtotal is not fully backed by supplier invoices: either none has been
   * registered for the lot, or some receptions are still awaiting theirs and are
   * carried at the cost they entered inventory at.
   */
  inventorySubtotalIsEstimated: boolean;
  /** Free-text liquidation notes stored on the purchase order; null when none. */
  notes: string | null;
  purchaseOrderNumber: number;
  purchaseOrderSecuencia: number;
  sales: LiquidationSalesRow[];
  supplierName: string;
  /** Boxes ordered on the purchase order (sum of the ordered quantities). */
  totalBoxes: number;
  /** inventorySubtotal + expensesSubtotal. */
  totalExpenses: number;
  totalSales: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

const toNumber = (value: unknown): number => {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
};

/**
 * Physical boxes still in stock for a lot, summed across every product /
 * warehouse / document line that carries it.
 *
 * kardex_lote is partitioned by period (mes/ano); at each month close the
 * balance is carried forward into a fresh row for the next period, but only
 * for lines that still hold stock — a line that sells through drops to zero and
 * stops being carried. So the current remaining for each distinct line is its
 * latest-period row, and sold-through lines simply contribute nothing.
 */
const getBoxesLeftForLote = async (
  lote: string,
  organizationId: string,
): Promise<number> => {
  const rows = await prisma.kardexLote.findMany({
    where: { KLOrganizationId: organizationId, KLLote: lote },
    select: {
      KLInvcaruniId: true,
      KLCiudadId: true,
      KAlmacenId: true,
      KLNroDocumento: true,
      KLMes: true,
      KLAno: true,
      KLExistenciaFin: true,
    },
  });

  // Keep only the latest-period row for each distinct lot line.
  const latestByLine = new Map<string, { periodo: number; existencia: number }>();
  for (const row of rows) {
    const key = `${row.KLInvcaruniId}|${row.KLCiudadId}|${row.KAlmacenId}|${row.KLNroDocumento}`;
    const periodo = row.KLAno * 12 + row.KLMes;
    const current = latestByLine.get(key);
    if (!current || periodo > current.periodo) {
      latestByLine.set(key, {
        periodo,
        existencia: toNumber(row.KLExistenciaFin),
      });
    }
  }

  let total = 0;
  for (const line of latestByLine.values()) total += line.existencia;
  return round2(total);
};

/**
 * The receptions of a purchase order that no supplier invoice covers yet, each
 * with the cost its goods entered inventory at.
 *
 * A package list is invoiced at most once — invoicing stamps PLGPayableInvoiceId
 * — so filtering on that field yields exactly the receptions the payable-invoice
 * sum leaves out, with no risk of counting a box twice.
 *
 * The entry cost lives on the reception movement (Movkar.MVCostoUltimo), the
 * same field the invoice reconciles against; PLUMovkarId carries no Prisma
 * relation, so the movements are read separately. A line with no movement, or
 * one that entered at zero cost, contributes nothing rather than guessing.
 */
const getUninvoicedReceptionCosts = async (
  purchaseOrderId: number,
  organizationId: string,
): Promise<UninvoicedReceptionCost[]> => {
  const items = await prisma.packageListU.findMany({
    where: {
      PLUOrganizationId: organizationId,
      packageListG: {
        PLGPurchaseOrderGId: purchaseOrderId,
        PLGPayableInvoiceId: null,
      },
    },
    select: { PLUCantidad: true, PLUMovkarId: true },
  });
  if (items.length === 0) return [];

  const movkarIds = items
    .map((item) => item.PLUMovkarId)
    .filter((id): id is number => id != null);

  const movements = await prisma.movkar.findMany({
    where: { MVOrganizationId: organizationId, MVId: { in: movkarIds } },
    select: { MVId: true, MVCostoUltimo: true },
  });
  const costByMovkarId = new Map(
    movements.map((movement) => [movement.MVId, movement.MVCostoUltimo]),
  );

  return items.map((item) => ({
    quantity: item.PLUCantidad,
    unitCost:
      item.PLUMovkarId == null ? 0 : costByMovkarId.get(item.PLUMovkarId) ?? 0,
  }));
};

/**
 * Credit and debit notes registered against a set of payable invoices, summed
 * per invoice. Payments are deliberately excluded: they move the balance, not
 * the cost of the goods.
 */
const obtenerNotasPorFactura = async (
  payableInvoiceIds: number[],
  organizationId: string,
) => {
  if (payableInvoiceIds.length === 0) {
    return new Map<number, { credito: number; debito: number }>();
  }

  const movimientos = await prisma.movCXP.findMany({
    where: {
      MCPOrganizationId: organizationId,
      MCPPayableInvoiceId: { in: payableInvoiceIds },
      MCPMovementType: { in: [MovCXPType.CREDIT_NOTE, MovCXPType.DEBIT_NOTE] },
    },
    select: {
      MCPPayableInvoiceId: true,
      MCPMovementType: true,
      MCPValor: true,
    },
    orderBy: { MCPSecuencia: "asc" },
  });

  return sumNotesByInvoice(movimientos);
};

/**
 * Builds the liquidation of a MAIN purchase order: what the lot cost (its own
 * payable invoices plus the services invoiced through its SECONDARY orders),
 * what it sold for (every sales invoice carrying the lot), and the balance.
 *
 * Read-only — nothing is persisted and no state changes.
 */
export const getLiquidationData = async (
  secuencia: number,
  organizationId: string,
): Promise<LiquidationData> => {
  const purchaseOrder = await getPurchaseOrderBySecuencia(
    secuencia,
    organizationId,
  );

  if (purchaseOrder.POGTipo !== TipoPurchaseOrder.MAIN) {
    throw new EntityValidationError(
      "Only main purchase orders can be liquidated",
    );
  }

  // 1. Header: arrival date (first reception) and ordered boxes.
  //    headerInclude already orders package lists by reception date ascending.
  const arrivalDate = purchaseOrder.packageLists[0]?.PLGFechaRecepcion ?? null;
  const totalBoxes = purchaseOrder.purchaseOrderU.reduce(
    (sum, item) => sum + toNumber(item.POUCantidad),
    0,
  );
  const boxesLeft = await getBoxesLeftForLote(
    String(purchaseOrder.POGNro),
    organizationId,
  );
  const boxesLeftToArrive = computeBoxesLeftToArrive(
    purchaseOrder.purchaseOrderU,
    purchaseOrder.packageLists,
  );

  // 2. Inventory subtotal: the invoices that costed this purchase order,
  //    adjusted by their credit/debit notes, plus the receptions still waiting
  //    for a supplier invoice — those are already costed in the kardex, and
  //    leaving them out reported a zero cost against sales already booked.
  const inventoryInvoices = (
    await getPayableInvoicesByPurchaseOrder(secuencia, organizationId)
  ).filter((invoice) => invoice.PIGEstado !== EstadoPayableInvoice.VOIDED);

  const inventoryNotes = await obtenerNotasPorFactura(
    inventoryInvoices.map((invoice) => invoice.PIGId),
    organizationId,
  );

  const uninvoicedReceptions = await getUninvoicedReceptionCosts(
    purchaseOrder.POGId,
    organizationId,
  );

  const { isEstimated: inventorySubtotalIsEstimated, subtotal: inventorySubtotal } =
    computeInventorySubtotal(
      inventoryInvoices,
      inventoryNotes,
      uninvoicedReceptions,
    );

  // 3. Expenses: every line of every invoice registered on the SECONDARY
  //    purchase orders that hang off this one (freight, broker, warehouse...).
  const secondaryOrders = await prisma.purchaseOrderG.findMany({
    where: {
      POGOrganizationId: organizationId,
      POGParentPurchaseOrderId: purchaseOrder.POGId,
      POGEstado: { not: "VOIDED" },
    },
    select: { POGId: true },
  });

  const expenses: LiquidationLine[] = [];

  if (secondaryOrders.length > 0) {
    const secondaryInvoices = await prisma.payableInvoiceG.findMany({
      where: {
        PIGOrganizationId: organizationId,
        PIGPurchaseOrderGId: {
          in: secondaryOrders.map((order) => order.POGId),
        },
        PIGEstado: { not: EstadoPayableInvoice.VOIDED },
      },
      include: {
        payableInvoiceU: { orderBy: { PIUNro: "asc" } },
      },
      orderBy: { PIGNro: "asc" },
    });

    const secondaryNotes = await obtenerNotasPorFactura(
      secondaryInvoices.map((invoice) => invoice.PIGId),
      organizationId,
    );

    for (const invoice of secondaryInvoices) {
      for (const line of invoice.payableInvoiceU) {
        expenses.push({
          amount: round2(toNumber(line.PIUVrNeto)),
          label: line.PIUDescripcion,
        });
      }

      // Notes are registered against the invoice as a whole, so they get their
      // own signed rows instead of being folded into a line.
      const notas = secondaryNotes.get(invoice.PIGId);
      if (notas?.credito) {
        expenses.push({
          amount: round2(-notas.credito),
          label: `Credit note - invoice ${invoice.PIGNro}`,
        });
      }
      if (notas?.debito) {
        expenses.push({
          amount: round2(notas.debito),
          label: `Debit note - invoice ${invoice.PIGNro}`,
        });
      }
    }
  }

  // 3b. Quality-loss outputs registered against this lot. Each loss movement is
  //     a cost against the lot (goods that can no longer be sold), so it joins the
  //     expenses list as its own row (avg cost × quantity), matching how the
  //     secondary-PO items are listed. The lot key is the MAIN PO number, same as
  //     everywhere else.
  const lossMovements = await prisma.movkar.findMany({
    where: {
      MVOrganizationId: organizationId,
      MVLote: String(purchaseOrder.POGNro),
      tmovkar: { TProposito: TipoPropositoMovkar.PERDIDA_CALIDAD },
    },
    include: {
      invcaruni: {
        select: {
          CKDescripcion: true,
          unidadDeMedida: { select: { UMDescripcion: true } },
        },
      },
    },
    orderBy: [{ MVFecha: "asc" }, { MVSecuencial: "asc" }],
  });

  for (const mov of lossMovements) {
    const cantidad = toNumber(mov.MVCantidad);
    const unidad = mov.invcaruni.unidadDeMedida?.UMDescripcion?.trim();
    expenses.push({
      amount: round2(toNumber(mov.MVCostoSalida) * cantidad),
      label: `Quality loss - ${mov.invcaruni.CKDescripcion} (${cantidad}${
        unidad ? ` ${unidad}` : ""
      })`,
    });
  }

  const expensesSubtotal = round2(
    expenses.reduce((sum, line) => sum + line.amount, 0),
  );

  // 4. Sales: every sales-invoice item carrying this lot. The lot is the
  //    purchase order number (set on reception in package-list.service.ts);
  //    the lot document number only distinguishes package lists within the
  //    same order, so it is not part of the filter.
  //    Credit-note returns are stored as negative Facturau rows on the same
  //    invoice, so summing FUVrNeto per invoice already nets refunds out.
  const salesItems = await prisma.facturau.findMany({
    where: {
      FUOrganizationId: organizationId,
      FULote: String(purchaseOrder.POGNro),
      facturag: { FGEstado: { not: EstadoFactura.VOIDED } },
    },
    select: {
      FUVrNeto: true,
      facturag: { select: { FGNro: true } },
    },
  });

  const salesByInvoice = new Map<number, number>();
  for (const item of salesItems) {
    const invoiceNumber = item.facturag.FGNro;
    salesByInvoice.set(
      invoiceNumber,
      (salesByInvoice.get(invoiceNumber) ?? 0) + toNumber(item.FUVrNeto),
    );
  }

  const sales: LiquidationSalesRow[] = [...salesByInvoice.entries()]
    .sort(([a], [b]) => a - b)
    .map(([invoiceNumber, amount]) => ({
      amount: round2(amount),
      invoiceNumber: String(invoiceNumber),
    }));

  const totalSales = round2(sales.reduce((sum, row) => sum + row.amount, 0));
  const totalExpenses = round2(inventorySubtotal + expensesSubtotal);

  return {
    arrivalDate,
    boxesLeft,
    boxesLeftToArrive,
    expenses,
    expensesSubtotal,
    grandTotal: round2(totalSales - totalExpenses),
    inventorySubtotal,
    inventorySubtotalIsEstimated,
    notes: purchaseOrder.POGLiquidationNotes ?? null,
    purchaseOrderNumber: purchaseOrder.POGNro,
    purchaseOrderSecuencia: purchaseOrder.POGOrgSecuencia,
    sales,
    supplierName: purchaseOrder.mproved?.MPDescripcion ?? "",
    totalBoxes,
    totalExpenses,
    totalSales,
  };
};

/**
 * Persists the free-text liquidation notes on the MAIN purchase order.
 * Allowed only once the lot is fully liquidated (no boxes left), mirroring the
 * condition under which the note editor is offered.
 */
export const updateLiquidationNotes = async (
  secuencia: number,
  notes: string,
  organizationId: string,
): Promise<void> => {
  const purchaseOrder = await getPurchaseOrderBySecuencia(
    secuencia,
    organizationId,
  );

  if (purchaseOrder.POGTipo !== TipoPurchaseOrder.MAIN) {
    throw new EntityValidationError(
      "Only main purchase orders can be liquidated",
    );
  }

  const boxesLeft = await getBoxesLeftForLote(
    String(purchaseOrder.POGNro),
    organizationId,
  );
  if (boxesLeft > 0) {
    throw new EntityValidationError(
      "Liquidation notes can only be edited once the lot is fully liquidated",
    );
  }

  await prisma.purchaseOrderG.update({
    where: { POGId: purchaseOrder.POGId },
    data: { POGLiquidationNotes: notes },
  });
};
