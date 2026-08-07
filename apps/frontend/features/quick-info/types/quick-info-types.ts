/**
 * Mirrors the backend contracts in
 * apps/backend/src/api/dashboard/quick-info/quick-info.types.ts.
 *
 * The API sends numbers and semantic status enums only — colours and compact
 * currency strings are produced in lib/quick-info-format.ts.
 */

export type QuickInfoSeverity = "critical" | "warning" | "info";
export type QuickInfoClientStatus = "onTime" | "slow" | "overdue";
export type QuickInfoInvoiceStatus = "overdue" | "partial";
export type QuickInfoSupplierStatus = "overdue" | "dueSoon" | "current";
export type QuickInfoLotStatus = "costed" | "pendingCost";

// ── Overview ────────────────────────────────────────────────────────

export interface QuickInfoAttentionItem {
  id: string;
  severity: QuickInfoSeverity;
  title: string;
  detail: string;
  badge: string;
  href: string;
}

export interface QuickInfoTopClient {
  clientId: number;
  name: string;
  amount: number;
  invoiceCount: number;
  avgPaymentDays: number | null;
  status: QuickInfoClientStatus;
}

export interface QuickInfoOverviewResponse {
  kpis: {
    salesThisMonth: number;
    salesPreviousMonth: number;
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
    dso: number;
    avgTermDays: number;
    packageListsThisMonth: number;
    packageListRangeStart: string | null;
    packageListRangeEnd: string | null;
  };
  topClients: QuickInfoTopClient[];
}

// ── Receivables ─────────────────────────────────────────────────────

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

// ── Payables ────────────────────────────────────────────────────────

export interface QuickInfoSupplierBalance {
  supplierId: number;
  name: string;
  balance: number;
  openInvoiceCount: number;
  lastInvoiceDate: string | null;
  status: QuickInfoSupplierStatus;
}

export interface QuickInfoPendingCostLot {
  packageListId: number;
  orgSecuencia: number;
  supplierName: string;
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
    dueWithinTopSupplier: string | null;
    pendingCostLotCount: number;
  };
  suppliers: QuickInfoSupplierBalance[];
  incompleteLots: QuickInfoPendingCostLot[];
}

// ── Inventory ───────────────────────────────────────────────────────

export interface QuickInfoStockByProduct {
  invcaruniId: number;
  product: string;
  stock: number;
  percentage: number;
}

export interface QuickInfoLot {
  packageListId: number;
  orgSecuencia: number;
  supplierName: string;
  receptionDate: string;
  quantity: number;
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

// ── Sales intel ─────────────────────────────────────────────────────

export interface QuickInfoTopBuyer {
  clientId: number;
  name: string;
  amount: number;
  percentage: number;
}

export interface QuickInfoRegion {
  regionName: string;
  clientNames: string[];
  amount: number;
  percentage: number;
}

export interface QuickInfoVendorPerformance {
  vendorId: number;
  name: string;
  initials: string;
  billed: number;
  avgCollectionDays: number | null;
  recoveredPct: number;
  clientNames: string[];
}

export interface QuickInfoProductShare {
  invcaruniId: number;
  product: string;
  amount: number;
  percentage: number;
}

export interface QuickInfoSalesResponse {
  kpis: {
    topClient: {
      clientId: number;
      name: string;
      amount: number;
      invoiceCount: number;
    } | null;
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
      date: string;
    } | null;
    list: QuickInfoProductShare[];
  };
}

// ── Query params ────────────────────────────────────────────────────

export interface QuickInfoOverviewQuery {
  attentionLimit?: number;
  topClientLimit?: number;
  dueWithinDays?: number;
}

export interface QuickInfoReceivablesQuery {
  debtorLimit?: number;
  overdueLimit?: number;
  dueWithinDays?: number;
}

export interface QuickInfoPayablesQuery {
  supplierLimit?: number;
  lotLimit?: number;
  dueWithinDays?: number;
}

export interface QuickInfoInventoryQuery {
  productLimit?: number;
  lotLimit?: number;
}

export interface QuickInfoSalesQuery {
  buyerLimit?: number;
  regionLimit?: number;
  productLimit?: number;
}
