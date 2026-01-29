import { useMemo, useCallback } from "react";
import { Control, useWatch } from "react-hook-form";
import type { DispatchOrderFormData } from "../../schemas/dispatch-order-schema";
import type { DispatchOrder } from "../../types/server-types";

/**
 * Hook to track selected product+lot combinations across all dispatch order items
 * Used to filter available lots and prevent duplicate lot selections for the same product
 *
 * Merges both form state items and database items to ensure complete coverage
 */
export function useSelectedProductLots(
  control: Control<DispatchOrderFormData>,
  currentIndex: number,
  details?: DispatchOrder["dispatchOrderU"],
  /** When form order differs from server order, skip this DOUId when iterating details */
  currentRowDOUId?: number,
) {
  // Watch all items to get selected product+lot combinations
  const allItems = useWatch({
    control,
    name: "dispatchOrderU",
  });

  // Extract all selected product+lot+document combinations (excluding current row)
  // Merge both form state and database items for complete coverage
  const selectedProductLots = useMemo(() => {
    const combinations: Array<{
      productoId: number;
      lote: number;
      nroDocumento: string;
    }> = [];
    const seen = new Set<string>();

    // First, add from database items (details) - these are authoritative
    details?.forEach((item) => {
      // Skip the server item that corresponds to the current form row (match by DOUId)
      if (currentRowDOUId != null && item.DOUId === currentRowDOUId) return;

      // Only include if product, lot, and document exist
      if (item.DOUInvcaruniId && item.DOULote && item.DOUNroDocumento) {
        const key = `${item.DOUInvcaruniId}-${item.DOULote}-${item.DOUNroDocumento}`;
        if (!seen.has(key)) {
          seen.add(key);
          combinations.push({
            productoId: item.DOUInvcaruniId,
            lote: item.DOULote,
            nroDocumento: item.DOUNroDocumento,
          });
        }
      }
    });

    // Then add from form state (for items not yet saved to DB)
    allItems?.forEach((item, index) => {
      // Skip current row
      if (index === currentIndex) return;

      // Only include if product, lot, and document are selected
      if (item.DOUInvcaruniId && item.DOULote && item.DOUNroDocumento) {
        const key = `${item.DOUInvcaruniId}-${item.DOULote}-${item.DOUNroDocumento}`;
        if (!seen.has(key)) {
          seen.add(key);
          combinations.push({
            productoId: item.DOUInvcaruniId,
            lote: item.DOULote,
            nroDocumento: item.DOUNroDocumento,
          });
        }
      }
    });

    return combinations;
  }, [allItems, currentIndex, details, currentRowDOUId]);

  // Get all lot+document combinations already selected for a specific product
  const getSelectedLotsForProduct = useCallback(
    (productoId: number): Array<{ lote: number; nroDocumento: string }> => {
      return selectedProductLots
        .filter((combo) => combo.productoId === productoId)
        .map((combo) => ({
          lote: combo.lote,
          nroDocumento: combo.nroDocumento,
        }));
    },
    [selectedProductLots],
  );

  return {
    getSelectedLotsForProduct,
  };
}
