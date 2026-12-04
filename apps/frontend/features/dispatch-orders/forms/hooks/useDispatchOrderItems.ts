import { useState, useCallback } from "react";
import type { ServerDispatchOrderItem } from "../../types/server-types";
import {
  useAddDispatchOrderItem,
  useUpdateDispatchOrderItem,
  useDeleteDispatchOrderItem,
} from "../../hooks/useDispatchOrders";
import { useToast } from "@/hooks/use-toast";

/**
 * Hook to manage dispatch order items state and operations
 * Handles real-time item addition, updates, and deletion
 */
export function useDispatchOrderItems(orderId: number | null) {
  const [items, setItems] = useState<ServerDispatchOrderItem[]>([]);
  const [updatingFields, setUpdatingFields] = useState<
    Set<{ itemId: number; field: string }>
  >(new Set());
  const { toast } = useToast();

  const addItemMutation = useAddDispatchOrderItem();
  const updateItemMutation = useUpdateDispatchOrderItem();
  const deleteItemMutation = useDeleteDispatchOrderItem();

  // Initialize items from server data
  const initializeItems = useCallback(
    (serverItems: ServerDispatchOrderItem[]) => {
      setItems(serverItems);
    },
    []
  );

  // Add new item to the order
  const addItem = useCallback(
    async (itemData: {
      DOUInvcaruniId: number;
      DOUCantidad: number;
      DOUVrUnitario: number;
      DOUDescuento: number;
      DOUTieneImpuesto: boolean;
      DOULote: string | null;
      DOUNroDocumento: string | null;
      DOUModoSalida: "MANUAL" | "AUTOMATICO";
    }) => {
      if (!orderId) {
        throw new Error("Order ID is required to add items");
      }

      try {
        const newItems = await addItemMutation.mutateAsync({
          orderId,
          itemData,
        });

        // Update local state with new items
        setItems((prev) => {
          // Replace items that match the product (in case of auto-split)
          const productIds = new Set(
            newItems.map((item) => item.DOUInvcaruniId)
          );
          const filtered = prev.filter(
            (item) => !productIds.has(item.DOUInvcaruniId)
          );
          return [...filtered, ...newItems];
        });

        return newItems;
      } catch (error: any) {
        toast({
          title: "Error adding item",
          description: error.message || "Failed to add item to order",
          variant: "destructive",
        });
        throw error;
      }
    },
    [orderId, addItemMutation, toast]
  );

  // Update item field
  const updateItem = useCallback(
    async (
      itemId: number,
      updateData: {
        DOUCantidad?: number;
        DOUVrUnitario?: number;
        DOUDescuento?: number;
        DOUPallets?: number | null;
        DOUTieneImpuesto?: boolean;
        DOULote?: string | null;
        DOUNroDocumento?: string | null;
        DOUDetalle?: string;
      }
    ) => {
      if (!orderId) {
        throw new Error("Order ID is required to update items");
      }

      // Track which field is being updated
      const fieldKeys = Object.keys(updateData);
      const updatingKeys = fieldKeys.map((key) => ({ itemId, field: key }));
      setUpdatingFields((prev) => {
        const next = new Set(prev);
        updatingKeys.forEach((key) => next.add(key));
        return next;
      });

      try {
        const updatedItems = await updateItemMutation.mutateAsync({
          orderId,
          itemId,
          updateData,
        });

        // Update local state
        setItems((prev) => {
          // If multiple items returned (auto-split), replace the original
          if (updatedItems.items.length > 1) {
            return prev
              .filter((item) => item.DOUId !== itemId)
              .concat(updatedItems.items);
          }
          // Single item update
          return prev.map((item) =>
            item.DOUId === itemId ? updatedItems.items[0] : item
          );
        });

        return updatedItems;
      } catch (error: any) {
        toast({
          title: "Error updating item",
          description: error.message || "Failed to update item",
          variant: "destructive",
        });
        throw error;
      } finally {
        // Clear updating flags
        setUpdatingFields((prev) => {
          const next = new Set(prev);
          updatingKeys.forEach((key) => next.delete(key));
          return next;
        });
      }
    },
    [orderId, updateItemMutation, toast]
  );

  // Delete item
  const deleteItem = useCallback(
    async (itemId: number) => {
      if (!orderId) {
        throw new Error("Order ID is required to delete items");
      }

      try {
        await deleteItemMutation.mutateAsync({ orderId, itemId });

        // Update local state
        setItems((prev) => prev.filter((item) => item.DOUId !== itemId));
      } catch (error: any) {
        toast({
          title: "Error deleting item",
          description: error.message || "Failed to delete item",
          variant: "destructive",
        });
        throw error;
      }
    },
    [orderId, deleteItemMutation, toast]
  );

  // Check if a specific field is being updated
  const isFieldUpdating = useCallback(
    (itemId: number, field: string) => {
      return updatingFields.has({ itemId, field });
    },
    [updatingFields]
  );

  return {
    items,
    initializeItems,
    addItem,
    updateItem,
    deleteItem,
    isFieldUpdating,
    isAddingItem: addItemMutation.isPending,
    isUpdatingItem: updateItemMutation.isPending,
    isDeletingItem: deleteItemMutation.isPending,
  };
}





