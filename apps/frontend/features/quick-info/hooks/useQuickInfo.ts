import { useQuery } from "@tanstack/react-query";
import { quickInfoApi, useQuickInfoQueries } from "../services/quick-info-api";
import type {
  QuickInfoInventoryQuery,
  QuickInfoOverviewQuery,
  QuickInfoPayablesQuery,
  QuickInfoReceivablesQuery,
  QuickInfoSalesQuery,
} from "../types/quick-info-types";

/**
 * Tabs unmount when you switch away, so each hook only runs while its tab is
 * open. A one-minute stale window makes going back to a tab instant without
 * showing figures that have drifted.
 */
const STALE_TIME = 60_000;

export function useQuickInfoOverview(params?: QuickInfoOverviewQuery) {
  const queries = useQuickInfoQueries();
  return useQuery({
    queryKey: queries.keys.overview(params),
    queryFn: () => quickInfoApi.getOverview(params),
    staleTime: STALE_TIME,
  });
}

export function useQuickInfoReceivables(params?: QuickInfoReceivablesQuery) {
  const queries = useQuickInfoQueries();
  return useQuery({
    queryKey: queries.keys.receivables(params),
    queryFn: () => quickInfoApi.getReceivables(params),
    staleTime: STALE_TIME,
  });
}

export function useQuickInfoPayables(params?: QuickInfoPayablesQuery) {
  const queries = useQuickInfoQueries();
  return useQuery({
    queryKey: queries.keys.payables(params),
    queryFn: () => quickInfoApi.getPayables(params),
    staleTime: STALE_TIME,
  });
}

export function useQuickInfoInventory(params?: QuickInfoInventoryQuery) {
  const queries = useQuickInfoQueries();
  return useQuery({
    queryKey: queries.keys.inventory(params),
    queryFn: () => quickInfoApi.getInventory(params),
    staleTime: STALE_TIME,
  });
}

export function useQuickInfoSales(params?: QuickInfoSalesQuery) {
  const queries = useQuickInfoQueries();
  return useQuery({
    queryKey: queries.keys.sales(params),
    queryFn: () => quickInfoApi.getSales(params),
    staleTime: STALE_TIME,
  });
}
