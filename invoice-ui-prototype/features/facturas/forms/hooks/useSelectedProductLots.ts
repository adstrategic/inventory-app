import { useMemo, useCallback } from "react";
import { Control, useWatch } from "react-hook-form";
import type { CreateDispatchOrderData } from "../../schemas/dispatch-order-schema";
import type { DispatchOrder } from "../../types/server-types";

/**
 * Hook to track selected product+lot combinations across all dispatch order items
 * Used to filter available lots and prevent duplicate lot selections for the same product
 *
 * Merges both form state items and database items to ensure complete coverage
 */
export function useSelectedProductLots(
  control: Control<CreateDispatchOrderData>,
  currentIndex: number,
  details?: DispatchOrder["dispatchOrderU"]
) {
  // Watch all items to get selected product+lot combinations
  const allItems = useWatch({
    control,
    name: "dispatchOrderU",
  });

  // Extract all selected product+lot combinations (excluding current row)
  // Merge both form state and database items for complete coverage
  const selectedProductLots = useMemo(() => {
    const combinations: Array<{ productoId: number; lote: number }> = [];
    const seen = new Set<string>();

    // First, add from database items (details) - these are authoritative
    details?.forEach((item, index) => {
      // Skip current row
      if (index === currentIndex) return;

      // Only include if product and lot exist
      if (item.DOUInvcaruniId && item.DOULote) {
        const key = `${item.DOUInvcaruniId}-${item.DOULote}`;
        if (!seen.has(key)) {
          seen.add(key);
          combinations.push({
            productoId: item.DOUInvcaruniId,
            lote: item.DOULote,
          });
        }
      }
    });

    // Then add from form state (for items not yet saved to DB)
    allItems?.forEach((item, index) => {
      // Skip current row
      if (index === currentIndex) return;

      // Only include if product is selected and lot is selected
      if (item.DOUInvcaruniId && item.DOULote) {
        const key = `${item.DOUInvcaruniId}-${item.DOULote}`;
        if (!seen.has(key)) {
          seen.add(key);
          combinations.push({
            productoId: item.DOUInvcaruniId,
            lote: item.DOULote,
          });
        }
      }
    });

    return combinations;
  }, [allItems, currentIndex, details]);

  // Get all lot numbers already selected for a specific product
  const getSelectedLotsForProduct = useCallback(
    (productoId: number) => {
      return selectedProductLots
        .filter((combo) => combo.productoId === productoId)
        .map((combo) => combo.lote);
    },
    [selectedProductLots]
  );

  return {
    getSelectedLotsForProduct,
  };
}
