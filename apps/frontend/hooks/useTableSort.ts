"use client";

import { useCallback, useState } from "react";
import type { SortOrder } from "@/components/shared/SortableTableHead";

export function useTableSort<T extends string>(
  defaultSortBy?: T,
  defaultSortOrder: SortOrder = "desc",
  onSortChange?: () => void,
) {
  const [sortBy, setSortBy] = useState<T | undefined>(defaultSortBy);
  const [sortOrder, setSortOrder] = useState<SortOrder>(defaultSortOrder);

  const handleSort = useCallback(
    (key: T, order?: SortOrder) => {
      if (order !== undefined) {
        setSortBy(key);
        setSortOrder(order);
      } else if (sortBy === key) {
        setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
      } else {
        setSortBy(key);
        setSortOrder("asc");
      }
      onSortChange?.();
    },
    [sortBy, onSortChange],
  );

  return { sortBy, sortOrder, handleSort };
}
