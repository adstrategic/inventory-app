import type {
  InvoiceDashboardStatus,
  PaginationMeta,
  StatusStats,
} from "@/features/invoice-dashboard";

export type BillingStatus = InvoiceDashboardStatus;
export type PaymentMethod = 'Bank Transfer' | 'Credit Card' | 'Check' | 'Cash';

export interface BillingInvoice {
  id: string;
  invoice_number: string;
  client: string;
  issue_date: string;
  due_date: string;
  total: number;
  balance: number;
  status: BillingStatus;
  payment_method: PaymentMethod | null;
  notes?: string;
  history?: { date: string; action: string; amount?: number }[];
}

export interface BillingFilterState {
  search: string;
  status: string;
  client: string;
  vendor: string;
  dateFrom: string;
  dateTo: string;
}

/** Wire shape from the backend; mapped to the shared `billed` series for charts. */
export interface MonthlyRevenue {
  month: string;
  revenue: number;
  paid: number;
}

export interface BillingDashboardResponse {
  rows: BillingInvoice[];
  pagination: PaginationMeta;
  kpis: {
    totalInvoices: number;
    totalRevenue: number;
    paidAmount: number;
    outstandingAmount: number;
  };
  statusStats: StatusStats;
  methodData: { method: PaymentMethod; amount: number }[];
  monthlyData: MonthlyRevenue[];
  filterOptions: {
    clients: string[];
    vendors: string[];
  };
}

export interface BillingDashboardQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  client?: string;
  vendor?: string;
  dateFrom?: string;
  dateTo?: string;
}
