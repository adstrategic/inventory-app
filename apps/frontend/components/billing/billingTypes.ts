export type BillingStatus = 'paid' | 'pending' | 'overdue';
export type PaymentMethod = 'Bank Transfer' | 'Credit Card' | 'Check' | 'Cash';

export interface BillingInvoice {
  id: string;
  invoice_number: string;
  client: string;
  issue_date: string;
  due_date: string;
  amount: number;
  tax: number;
  total: number;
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

export interface MonthlyRevenue {
  month: string;
  revenue: number;
  paid: number;
}

export interface BillingDashboardResponse {
  rows: BillingInvoice[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  kpis: {
    totalInvoices: number;
    totalRevenue: number;
    paidAmount: number;
    outstandingAmount: number;
  };
  statusStats: {
    paid: number;
    pending: number;
    overdue: number;
  };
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
