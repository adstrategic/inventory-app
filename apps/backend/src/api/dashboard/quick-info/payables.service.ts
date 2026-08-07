import { prisma } from "../../../core/db.js";
import { EstadoPackageList } from "../../../generated/prisma/client.js";
import { roundTo } from "../dio.js";
import type {
  QuickInfoPayablesResponse,
  QuickInfoPendingCostLot,
  QuickInfoSupplierBalance,
  QuickInfoSupplierStatus,
} from "./quick-info.types.js";
import {
  dueWithinCutoff,
  loadOpenPayables,
  toIsoDate,
  toNumber,
} from "./quick-info.shared.js";

export interface QuickInfoPayablesParams {
  organizationId: string;
  supplierLimit: number;
  lotLimit: number;
  dueWithinDays: number;
}

export const getQuickInfoPayables = async (
  params: QuickInfoPayablesParams,
): Promise<QuickInfoPayablesResponse> => {
  const { organizationId, supplierLimit, lotLimit, dueWithinDays } = params;
  const now = new Date();
  const dueCutoff = dueWithinCutoff(now, dueWithinDays);

  const [openPayables, pendingCostLotCount, pendingCostLots] = await Promise.all([
    loadOpenPayables(organizationId, now),
    prisma.packageListG.count({
      where: {
        PLGOrganizationId: organizationId,
        PLGEstado: EstadoPackageList.PENDING_INVOICE,
      },
    }),
    prisma.packageListG.findMany({
      where: {
        PLGOrganizationId: organizationId,
        PLGEstado: EstadoPackageList.PENDING_INVOICE,
      },
      orderBy: { PLGFechaRecepcion: "desc" },
      take: lotLimit,
      select: {
        PLGId: true,
        PLGOrgSecuencia: true,
        PLGFechaRecepcion: true,
        purchaseOrderG: {
          select: {
            POGNro: true,
            mproved: { select: { MPDescripcion: true } },
          },
        },
        packageListU: { select: { PLUCantidad: true } },
      },
    }),
  ]);

  const total = openPayables.reduce((sum, p) => sum + p.balance, 0);

  // ── Per-supplier balances ───────────────────────────────────────────
  const bySupplier = new Map<
    number,
    {
      balance: number;
      openInvoiceCount: number;
      lastInvoiceDate: Date | null;
      earliestDueDate: Date | null;
      hasOverdue: boolean;
    }
  >();
  for (const payable of openPayables) {
    const entry = bySupplier.get(payable.supplierId) ?? {
      balance: 0,
      openInvoiceCount: 0,
      lastInvoiceDate: null,
      earliestDueDate: null,
      hasOverdue: false,
    };
    entry.balance += payable.balance;
    entry.openInvoiceCount += 1;
    if (!entry.lastInvoiceDate || payable.createdDate > entry.lastInvoiceDate) {
      entry.lastInvoiceDate = payable.createdDate;
    }
    if (
      payable.dueDate &&
      (!entry.earliestDueDate || payable.dueDate < entry.earliestDueDate)
    ) {
      entry.earliestDueDate = payable.dueDate;
    }
    if (payable.isOverdue) entry.hasOverdue = true;
    bySupplier.set(payable.supplierId, entry);
  }

  const rankedSuppliers = [...bySupplier.entries()]
    .sort((a, b) => b[1].balance - a[1].balance)
    .slice(0, supplierLimit);

  const supplierIds = rankedSuppliers.map(([supplierId]) => supplierId);
  const supplierRows =
    supplierIds.length > 0
      ? await prisma.mproved.findMany({
          where: { MPId: { in: supplierIds } },
          select: { MPId: true, MPDescripcion: true },
        })
      : [];
  const supplierNames = new Map(
    supplierRows.map((row) => [row.MPId, row.MPDescripcion]),
  );

  const suppliers: QuickInfoSupplierBalance[] = rankedSuppliers.map(
    ([supplierId, entry]) => {
      let status: QuickInfoSupplierStatus = "current";
      if (entry.hasOverdue) {
        status = "overdue";
      } else if (entry.earliestDueDate && entry.earliestDueDate <= dueCutoff) {
        status = "dueSoon";
      }
      return {
        supplierId,
        name: supplierNames.get(supplierId) ?? `Supplier ${supplierId}`,
        balance: roundTo(entry.balance, 2),
        openInvoiceCount: entry.openInvoiceCount,
        lastInvoiceDate: toIsoDate(entry.lastInvoiceDate),
        status,
      };
    },
  );

  // ── "Due within N days" KPI, plus the supplier that dominates it ────
  const dueWithinBySupplier = new Map<number, number>();
  let dueWithinAmount = 0;
  for (const payable of openPayables) {
    if (!payable.dueDate || payable.dueDate > dueCutoff) continue;
    dueWithinAmount += payable.balance;
    dueWithinBySupplier.set(
      payable.supplierId,
      (dueWithinBySupplier.get(payable.supplierId) ?? 0) + payable.balance,
    );
  }
  const topDueSupplierId = [...dueWithinBySupplier.entries()].sort(
    (a, b) => b[1] - a[1],
  )[0]?.[0];
  let dueWithinTopSupplier: string | null = null;
  if (topDueSupplierId !== undefined) {
    dueWithinTopSupplier =
      supplierNames.get(topDueSupplierId) ??
      (
        await prisma.mproved.findUnique({
          where: { MPId: topDueSupplierId },
          select: { MPDescripcion: true },
        })
      )?.MPDescripcion ??
      null;
  }

  const incompleteLots: QuickInfoPendingCostLot[] = pendingCostLots.map((lot) => ({
    packageListId: lot.PLGId,
    orgSecuencia: lot.PLGOrgSecuencia,
    supplierName: lot.purchaseOrderG.mproved.MPDescripcion,
    receptionDate: toIsoDate(lot.PLGFechaRecepcion)!,
    totalQuantity: roundTo(
      lot.packageListU.reduce((sum, item) => sum + toNumber(item.PLUCantidad), 0),
      2,
    ),
    purchaseOrderNumber: lot.purchaseOrderG.POGNro,
  }));

  return {
    kpis: {
      total: roundTo(total, 2),
      activeSupplierCount: bySupplier.size,
      dueWithinAmount: roundTo(dueWithinAmount, 2),
      dueWithinDays,
      dueWithinTopSupplier,
      pendingCostLotCount,
    },
    suppliers,
    incompleteLots,
  };
};
