import { API_BASE_URL, apiFetch } from "@/lib/api-fetch";
import handleApiResponse from "./handleApiResponse";
import type {
  BillingDashboardQuery,
  BillingDashboardResponse,
} from "@/components/billing/billingTypes";

export const billingDashboardApi = {
  async getDashboard(
    query: BillingDashboardQuery,
  ): Promise<BillingDashboardResponse> {
    const params = new URLSearchParams();
    if (query.page) params.set("page", String(query.page));
    if (query.pageSize) params.set("pageSize", String(query.pageSize));
    if (query.search) params.set("search", query.search);
    if (query.status) params.set("status", query.status);
    if (query.client) params.set("client", query.client);
    if (query.vendor) params.set("vendor", query.vendor);
    if (query.dateFrom) params.set("dateFrom", query.dateFrom);
    if (query.dateTo) params.set("dateTo", query.dateTo);

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dashboard/billing?${params.toString()}`,
      { method: "GET" },
    );

    return handleApiResponse<BillingDashboardResponse>(response);
  },
};
