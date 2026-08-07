import { API_BASE_URL, apiFetch } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  PayablesDashboardQuery,
  PayablesDashboardResponse,
} from "../payablesTypes";

export const payablesDashboardApi = {
  async getDashboard(
    query: PayablesDashboardQuery,
  ): Promise<PayablesDashboardResponse> {
    const params = new URLSearchParams();
    if (query.page) params.set("page", String(query.page));
    if (query.pageSize) params.set("pageSize", String(query.pageSize));
    if (query.search) params.set("search", query.search);
    if (query.status) params.set("status", query.status);
    if (query.supplier) params.set("supplier", query.supplier);
    if (query.purchaseOrderType)
      params.set("purchaseOrderType", query.purchaseOrderType);
    if (query.dateFrom) params.set("dateFrom", query.dateFrom);
    if (query.dateTo) params.set("dateTo", query.dateTo);

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dashboard/payables?${params.toString()}`,
      { method: "GET" },
    );

    return handleApiResponse<PayablesDashboardResponse>(response);
  },
};

export default payablesDashboardApi;
