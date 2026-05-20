"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
  inventoryDashboardApi,
  type InventoryDashboardQuery,
} from "@/lib/api/inventory-dashboard";
import { movkarApi, type MovkarListQuery } from "@/lib/api/movkar";

const kardexDashboardKeys = {
  all: ["kardex-dashboard"] as const,
  inventory: (query: InventoryDashboardQuery) =>
    [...kardexDashboardKeys.all, "inventory", query] as const,
  movimientos: (query: MovkarListQuery) =>
    [...kardexDashboardKeys.all, "movimientos", query] as const,
};

export const useInventoryDashboard = (query: InventoryDashboardQuery) =>
  useQuery({
    queryKey: kardexDashboardKeys.inventory(query),
    queryFn: () => inventoryDashboardApi.getDashboard(query),
    placeholderData: keepPreviousData,
  });

export const useMovkarMovimientos = (
  query: MovkarListQuery,
  enabled: boolean,
) =>
  useQuery({
    queryKey: kardexDashboardKeys.movimientos(query),
    queryFn: () => movkarApi.getMovimientos(query),
    enabled,
    placeholderData: keepPreviousData,
  });
