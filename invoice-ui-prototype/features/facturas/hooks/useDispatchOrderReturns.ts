"use client";

import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { dispatchOrderApi, useDispatchOrderQueries } from "@/features/dispatch-orders/services/dispatch-order-api";
import type { DispatchOrder, ReturnItem } from "@/features/dispatch-orders/types/server-types";
import { useToast } from "@/hooks/use-toast";

interface UseDispatchOrderReturnsOptions {
  dispatchOrder: DispatchOrder;
  enabled?: boolean;
}

/**
 * Hook to manage dispatch order returns
 * - Fetches exit movements (Movkar)
 * - Groups by product and lot
 * - Calculates available quantity to return
 * - Handles real-time updates
 */
export function useDispatchOrderReturns({
  dispatchOrder,
  enabled = true,
}: UseDispatchOrderReturnsOptions) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();

  // Fetch exit movements
  const { data: movimientosSalida, isLoading: isLoadingMovimientos } = useQuery({
    queryKey: [
      ...queries.keys.detail(dispatchOrder.DOGOrgSecuencia),
      "movimientos-salida",
    ],
    queryFn: () =>
      dispatchOrderApi.obtenerMovimientosSalida(dispatchOrder.DOGOrgSecuencia),
    enabled: enabled && dispatchOrder.DOGEstado === "DISPATCHED",
  });

  // Process movements into return items
  const returnItems: ReturnItem[] = React.useMemo(() => {
    if (!movimientosSalida || !dispatchOrder.dispatchOrderU) return [];

    // Group movements by product and lot
    const groupedMovements = new Map<
      string,
      { cantidad: number; costo: number; DOUId: number }
    >();

    movimientosSalida.forEach((mov) => {
      const key = `${mov.MVInvcaruniId}-${mov.MVLote}`;
      const existing = groupedMovements.get(key);
      if (existing) {
        existing.cantidad += Number(mov.MVCantidad);
      } else {
        // Find corresponding dispatch order item
        const dispatchItem = dispatchOrder.dispatchOrderU.find(
          (item) => item.DOUInvcaruniId === mov.MVInvcaruniId
        );
        groupedMovements.set(key, {
          cantidad: Number(mov.MVCantidad),
          costo: Number(mov.MVCostoSalida ?? 0),
          DOUId: dispatchItem?.DOUId || 0,
        });
      }
    });

    // Convert to ReturnItem array
    const items: ReturnItem[] = [];
    groupedMovements.forEach((value, key) => {
      const [productoId, lote] = key.split("-").map(Number);
      const mov = movimientosSalida.find(
        (m) => m.MVInvcaruniId === productoId && m.MVLote === lote
      );
      const dispatchItem = dispatchOrder.dispatchOrderU.find(
        (item) => item.DOUInvcaruniId === productoId
      );

      if (mov && dispatchItem) {
        items.push({
          DOUId: dispatchItem.DOUId,
          productoId,
          productoNombre: mov.invcaruni.CKDescripcion,
          lote,
          cantidadDespachada: value.cantidad,
          cantidadYaDevuelta: dispatchItem.DOUCantidadDevuelta || 0,
          cantidadADevolver: 0,
          costoSalida: value.costo,
        });
      }
    });

    return items;
  }, [movimientosSalida, dispatchOrder.dispatchOrderU]);

  // Mutation to update returned quantity
  const updateCantidadDevueltaMutation = useMutation({
    mutationFn: async ({
      itemId,
      cantidadDevuelta,
    }: {
      itemId: number;
      cantidadDevuelta: number;
    }) => {
      return dispatchOrderApi.actualizarCantidadDevuelta(
        dispatchOrder.DOGOrgSecuencia,
        itemId,
        cantidadDevuelta
      );
    },
    onSuccess: () => {
      // Invalidate dispatch order query to refresh data
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(dispatchOrder.DOGOrgSecuencia),
      });
      // Also invalidate movements query to ensure consistency
      queryClient.invalidateQueries({
        queryKey: [
          ...queries.keys.detail(dispatchOrder.DOGOrgSecuencia),
          "movimientos-salida",
        ],
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error updating returned quantity",
        description: error.message || "Failed to update returned quantity",
        variant: "destructive",
      });
    },
  });

  return {
    returnItems,
    isLoadingMovimientos,
    updateCantidadDevuelta: updateCantidadDevueltaMutation.mutateAsync,
    isUpdating: updateCantidadDevueltaMutation.isPending,
  };
}

