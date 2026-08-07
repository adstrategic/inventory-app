import type {
  InvoiceDashboardStatus,
  PaginationMeta,
  StatusStats,
} from "@/features/invoice-dashboard";

/** Mirrors the backend `PayablesDashboardResponse` in dashboard.service.ts. */

export type PayableStatus = InvoiceDashboardStatus;

export type PayablePaymentMethod =
  | "Bank Transfer"
  | "Credit Card"
  | "Check"
  | "Cash"
  | "Wallet";

export type PurchaseOrderType = "MAIN" | "SECONDARY";

export interface PayableInvoiceRow {
  id: string;
  /** Drill-down key for /accounts-payable/:secuencia. */
  secuencia: number;
  invoice_number: string;
  /** The supplier's own document number — how AP reconciles the invoice. */
  supplier_invoice_number: string | null;
  supplier: string;
  issue_date: string;
  /** Payable invoices may have no agreed due date. */
  due_date: string | null;
  total: number;
  balance: number;
  status: PayableStatus;
  payment_method: PayablePaymentMethod | null;
  purchase_orders: string[];
  purchase_order_type: PurchaseOrderType | null;
}

export interface PayablesFilterState {
  search: string;
  status: string;
  supplier: string;
  purchaseOrderType: string;
  dateFrom: string;
  dateTo: string;
}

export interface PayablesMonthlyPoint {
  month: string;
  billed: number;
  paid: number;
}

export interface PayablesDashboardResponse {
  rows: PayableInvoiceRow[];
  pagination: PaginationMeta;
  kpis: {
    totalInvoices: number;
    totalPayable: number;
    paidAmount: number;
    outstandingAmount: number;
  };
  statusStats: StatusStats;
  methodData: { method: PayablePaymentMethod; amount: number }[];
  monthlyData: PayablesMonthlyPoint[];
  filterOptions: {
    suppliers: string[];
  };
}

export interface PayablesDashboardQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  supplier?: string;
  purchaseOrderType?: string;
  dateFrom?: string;
  dateTo?: string;
}
