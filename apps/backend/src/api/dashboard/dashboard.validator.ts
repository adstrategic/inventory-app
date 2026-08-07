import { z } from "zod";

export const dashboardQuerySchema = z.object({
  dateRange: z
    .enum(["30d", "60d", "90d", "6m", "1y", "Custom"])
    .optional()
    .default("6m"),
  country: z.string().optional().default("All"),
  product: z.string().optional().default("All"),
  invcaruniId: z.coerce.number().int().positive().optional(),
  group: z.string().optional().default("All"),
  search: z.string().optional().default(""),
  productPage: z.coerce.number().int().min(1).optional().default(1),
  productLimit: z.coerce.number().int().min(1).max(100).optional().default(10),
  lotPage: z.coerce.number().int().min(1).optional().default(1),
  lotLimit: z.coerce.number().int().min(1).max(100).optional().default(10),
  lotSearch: z.string().optional().default(""),
});

export type DashboardQueryDto = z.infer<typeof dashboardQuerySchema>;

export const billingDashboardQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().optional().default(""),
  status: z.enum(["All", "paid", "pending", "overdue"]).optional().default("All"),
  client: z.string().optional().default("All"),
  vendor: z.string().optional().default("All"),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
});

export type BillingDashboardQueryDto = z.infer<typeof billingDashboardQuerySchema>;

// Accounts-payable counterpart of the billing dashboard. No vendor dimension
// exists on the payable side, so purchase-order type takes that slot.
export const payablesDashboardQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().optional().default(""),
  status: z.enum(["All", "paid", "pending", "overdue"]).optional().default("All"),
  supplier: z.string().optional().default("All"),
  purchaseOrderType: z
    .enum(["All", "MAIN", "SECONDARY"])
    .optional()
    .default("All"),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
});

export type PayablesDashboardQueryDto = z.infer<
  typeof payablesDashboardQuerySchema
>;

// Quick Info serves one endpoint per tab. Every field is an optional list size
// or window with a sensible default, so a bare GET returns the dashboard as the
// UI expects it.
const dueWithinDays = z.coerce.number().int().min(1).max(90).optional().default(7);
const listLimit = (fallback: number) =>
  z.coerce.number().int().min(1).max(50).optional().default(fallback);

export const quickInfoOverviewQuerySchema = z.object({
  attentionLimit: listLimit(5),
  topClientLimit: listLimit(3),
  dueWithinDays,
});

export const quickInfoReceivablesQuerySchema = z.object({
  debtorLimit: listLimit(6),
  overdueLimit: listLimit(10),
  dueWithinDays,
});

export const quickInfoPayablesQuerySchema = z.object({
  supplierLimit: listLimit(5),
  lotLimit: listLimit(5),
  dueWithinDays,
});

export const quickInfoInventoryQuerySchema = z.object({
  productLimit: listLimit(6),
  lotLimit: listLimit(5),
});

export const quickInfoSalesQuerySchema = z.object({
  buyerLimit: listLimit(6),
  regionLimit: listLimit(5),
  productLimit: listLimit(6),
});

export type QuickInfoOverviewQueryDto = z.infer<
  typeof quickInfoOverviewQuerySchema
>;
export type QuickInfoReceivablesQueryDto = z.infer<
  typeof quickInfoReceivablesQuerySchema
>;
export type QuickInfoPayablesQueryDto = z.infer<
  typeof quickInfoPayablesQuerySchema
>;
export type QuickInfoInventoryQueryDto = z.infer<
  typeof quickInfoInventoryQuerySchema
>;
export type QuickInfoSalesQueryDto = z.infer<typeof quickInfoSalesQuerySchema>;
