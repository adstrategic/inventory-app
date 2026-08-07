/**
 * Response contracts for the five Quick Info tabs.
 *
 * Every figure is org-scoped and derived from transactional models. The static
 * Excel-seed reporting tables (AccountsReceivable, DSO, SalesAc) are never used
 * here — they carry no organizationId.
 *
 * The API never sends presentation details (colours, Tailwind classes, compact
 * currency strings). It sends numbers plus semantic status enums; the frontend
 * maps those to styles.
 */

/** Severity ranking used by the Overview attention list. */
export type QuickInfoSeverity = "critical" | "warning" | "info";

/** How a client is paying, derived from due dates and average payment days. */
export type QuickInfoClientStatus = "onTime" | "slow" | "overdue";

/** How an open receivable stands relative to its due date. */
export type QuickInfoInvoiceStatus = "overdue" | "partial";

/** How a supplier balance stands relative to its earliest due date. */
export type QuickInfoSupplierStatus = "overdue" | "dueSoon" | "current";

/** Whether a received package list has been costed by a payable invoice yet. */
export type QuickInfoLotStatus = "costed" | "pendingCost";

// ─────────────────────────────────────────────
// Overview
// ─────────────────────────────────────────────

export interface QuickInfoAttentionItem {
  /** Stable key, e.g. "invoice-1234" — safe to use as a React key. */
  id: string;
  severity: QuickInfoSeverity;
  title: string;
  detail: string;
  /** Short uppercase-able label, e.g. "overdue", "no cost". */
  badge: string;
  /** In-app deep link to the underlying record. */
  href: string;
}

export interface QuickInfoTopClient {
  clientId: number;
  name: string;
  amount: number;
  invoiceCount: number;
  /** Null when none of the client's invoices in the period have been paid. */
  avgPaymentDays: number | null;
  status: QuickInfoClientStatus;
}

export interface QuickInfoOverviewResponse {
  kpis: {
    salesThisMonth: number;
    salesPreviousMonth: number;
    /** Null when the previous month had no sales (no meaningful baseline). */
    salesDeltaPct: number | null;
    receivablesTotal: number;
    receivablesOverdueAmount: number;
    payablesTotal: number;
    activeSupplierCount: number;
    netPosition: number;
  };
  attention: QuickInfoAttentionItem[];
  financialSummary: {
    receivablesTotal: number;
    payablesTotal: number;
    collectedThisMonth: number;
    salesThisMonth: number;
    /** Average days from issue to payment for invoices paid in the period. */
    dso: number;
    /** Average agreed credit term on invoices issued in the period. */
    avgTermDays: number;
    packageListsThisMonth: number;
    /** ISO date of the first reception in the period, or null when none. */
    packageListRangeStart: string | null;
    packageListRangeEnd: string | null;
  };
  topClients: QuickInfoTopClient[];
}

// ─────────────────────────────────────────────
// Receivables
// ─────────────────────────────────────────────

export interface QuickInfoDebtor {
  clientId: number;
  name: string;
  balance: number;
  overdueBalance: number;
}

export interface QuickInfoOverdueInvoice {
  invoiceId: number;
  invoiceNumber: number;
  clientName: string;
  /** ISO date. */
  dueDate: string;
  daysOverdue: number;
  balance: number;
  total: number;
  status: QuickInfoInvoiceStatus;
}

export interface QuickInfoReceivablesResponse {
  kpis: {
    total: number;
    openInvoiceCount: number;
    overdueAmount: number;
    overdueInvoiceCount: number;
    dueWithinAmount: number;
    dueWithinCount: number;
    dueWithinDays: number;
    collectedThisMonth: number;
    collectedPreviousMonth: number;
  };
  debtors: QuickInfoDebtor[];
  overdueInvoices: QuickInfoOverdueInvoice[];
}

// ─────────────────────────────────────────────
// Payables
// ─────────────────────────────────────────────

export interface QuickInfoSupplierBalance {
  supplierId: number;
  name: string;
  balance: number;
  openInvoiceCount: number;
  /** ISO date of the most recent invoice from this supplier, or null. */
  lastInvoiceDate: string | null;
  status: QuickInfoSupplierStatus;
}

export interface QuickInfoPendingCostLot {
  packageListId: number;
  orgSecuencia: number;
  supplierName: string;
  /** ISO date. */
  receptionDate: string;
  totalQuantity: number;
  purchaseOrderNumber: number;
}

export interface QuickInfoPayablesResponse {
  kpis: {
    total: number;
    activeSupplierCount: number;
    dueWithinAmount: number;
    dueWithinDays: number;
    /** Supplier with the largest amount due in the window, or null. */
    dueWithinTopSupplier: string | null;
    pendingCostLotCount: number;
  };
  suppliers: QuickInfoSupplierBalance[];
  incompleteLots: QuickInfoPendingCostLot[];
}

// ─────────────────────────────────────────────
// Inventory
// ─────────────────────────────────────────────

export interface QuickInfoStockByProduct {
  invcaruniId: number;
  product: string;
  stock: number;
  /** Share of total stock units, 0–100. */
  percentage: number;
}

export interface QuickInfoLot {
  packageListId: number;
  orgSecuencia: number;
  supplierName: string;
  /** ISO date. */
  receptionDate: string;
  quantity: number;
  /** Net value of the payable invoice that costed this lot; null when pending. */
  costUsd: number | null;
  status: QuickInfoLotStatus;
}

export interface QuickInfoInventoryResponse {
  kpis: {
    stockUnits: number;
    globalDio: number;
    lotsThisMonth: number;
    lastLot: QuickInfoLot | null;
  };
  stockByProduct: QuickInfoStockByProduct[];
  latestLots: QuickInfoLot[];
}

// ─────────────────────────────────────────────
// Sales intel
// ─────────────────────────────────────────────

export interface QuickInfoTopBuyer {
  clientId: number;
  name: string;
  amount: number;
  /** Share of the leader's amount, 0–100 — drives the relative bar width. */
  percentage: number;
}

export interface QuickInfoRegion {
  regionName: string;
  clientNames: string[];
  amount: number;
  /** Share of total period sales, 0–100. */
  percentage: number;
}

export interface QuickInfoVendorPerformance {
  vendorId: number;
  name: string;
  initials: string;
  billed: number;
  /** Null when none of this vendor's period invoices have been paid. */
  avgCollectionDays: number | null;
  recoveredPct: number;
  clientNames: string[];
}

export interface QuickInfoProductShare {
  invcaruniId: number;
  product: string;
  amount: number;
  /** Share of total period sales, 0–100. */
  percentage: number;
}

export interface QuickInfoSalesResponse {
  kpis: {
    topClient: { clientId: number; name: string; amount: number; invoiceCount: number } | null;
    activeClientCount: number;
    activeClientDelta: number;
    avgPaymentDays: number | null;
  };
  topBuyers: QuickInfoTopBuyer[];
  salesByRegion: QuickInfoRegion[];
  vendorPerformance: QuickInfoVendorPerformance[];
  topProducts: {
    dominant: QuickInfoProductShare | null;
    highestPrice: {
      unitPrice: number;
      product: string;
      clientName: string;
      /** ISO date of the invoice that achieved the price. */
      date: string;
    } | null;
    list: QuickInfoProductShare[];
  };
}
