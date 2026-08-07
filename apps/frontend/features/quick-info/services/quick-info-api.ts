import { API_BASE_URL, apiFetch } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  QuickInfoInventoryQuery,
  QuickInfoInventoryResponse,
  QuickInfoOverviewQuery,
  QuickInfoOverviewResponse,
  QuickInfoPayablesQuery,
  QuickInfoPayablesResponse,
  QuickInfoReceivablesQuery,
  QuickInfoReceivablesResponse,
  QuickInfoSalesQuery,
  QuickInfoSalesResponse,
} from "../types/quick-info-types";

const BASE = `${API_BASE_URL}/api/inventario/dashboard/quick-info`;

/** Query objects are flat bags of optional numbers. */
type QueryParams = Record<string, number | undefined>;

/** Serialises only the params that were actually provided; the backend applies
 *  its own defaults for the rest. */
const toSearchParams = (params?: object): string => {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries((params ?? {}) as QueryParams)) {
    if (value !== undefined) sp.set(key, String(value));
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
};

const get = async <T>(path: string, params?: object): Promise<T> => {
  const response = await apiFetch(`${BASE}/${path}${toSearchParams(params)}`, {
    method: "GET",
  });
  return handleApiResponse<T>(response);
};

export const quickInfoApi = {
  getOverview(query?: QuickInfoOverviewQuery) {
    return get<QuickInfoOverviewResponse>("overview", query);
  },
  getReceivables(query?: QuickInfoReceivablesQuery) {
    return get<QuickInfoReceivablesResponse>("receivables", query);
  },
  getPayables(query?: QuickInfoPayablesQuery) {
    return get<QuickInfoPayablesResponse>("payables", query);
  },
  getInventory(query?: QuickInfoInventoryQuery) {
    return get<QuickInfoInventoryResponse>("inventory", query);
  },
  getSales(query?: QuickInfoSalesQuery) {
    return get<QuickInfoSalesResponse>("sales", query);
  },
};

export function useQuickInfoQueries() {
  const all = ["quickInfo"] as const;
  return {
    keys: {
      all,
      overview: (params?: QuickInfoOverviewQuery) =>
        [...all, "overview", params] as const,
      receivables: (params?: QuickInfoReceivablesQuery) =>
        [...all, "receivables", params] as const,
      payables: (params?: QuickInfoPayablesQuery) =>
        [...all, "payables", params] as const,
      inventory: (params?: QuickInfoInventoryQuery) =>
        [...all, "inventory", params] as const,
      sales: (params?: QuickInfoSalesQuery) => [...all, "sales", params] as const,
    },
  };
}

export default quickInfoApi;
