import type { ReactNode } from "react";

/**
 * Presentation types shared by the receivables (billing consultation) and
 * payables (payables consultation) dashboards. Nothing here names a client, a
 * supplier or an invoice field — the domain-specific shapes live next to each
 * dashboard.
 */

export type InvoiceDashboardStatus = "paid" | "pending" | "overdue";

/** One point of the billed-vs-paid time series. */
export interface MonthlySeriesPoint {
  month: string;
  billed: number;
  paid: number;
}

export interface PaymentMethodSlice {
  method: string;
  amount: number;
}

export interface StatusStats {
  paid: number;
  pending: number;
  overdue: number;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

/** A single card in the KPI strip. Callers supply the already-formatted value. */
export interface KpiCard {
  id: string;
  title: string;
  value: string;
  subtext: string;
  icon: ReactNode;
  valueColor: string;
  tooltip: string;
}

/** A single cell of the floating summary bar. */
export interface SummaryItem {
  label: string;
  value: string;
  valueColor?: string;
}
