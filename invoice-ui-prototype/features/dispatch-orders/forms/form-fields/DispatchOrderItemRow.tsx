"use client";

import { useCallback, useMemo, useState, useRef } from "react";
import {
  Control,
  FieldArrayWithId,
  UseFormSetValue,
  useWatch,
  useFormContext,
} from "react-hook-form";
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { TableCell, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, Loader2 } from "lucide-react";
import type { CreateDispatchOrderData } from "../../schemas/dispatch-order-schema";
import { ProductoSelector } from "@/components/shared/selectors/producto-selector";
import { LotSelector } from "@/components/shared/selectors/LotSelector";
import { useFirstAlmacen } from "../../hooks/useFirstAlmacen";
import { DispatchOrder } from "../../types/server-types";
import { useSelectedProductLots } from "../hooks/useSelectedProductLots";
import { useDebouncedFieldUpdate } from "../hooks/useDebouncedFieldUpdate";
import {
  useAddDispatchOrderItem,
  useUpdateDispatchOrderItem,
  useDeleteDispatchOrderItem,
} from "../../hooks/useDispatchOrders";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useDispatchOrderQueries } from "../../services/dispatch-order-api";

interface DispatchOrderItemRowProps {
  orderId: number;
  field: FieldArrayWithId<CreateDispatchOrderData, "dispatchOrderU", "id">;
  index: number;
  control: Control<CreateDispatchOrderData>;
  setValue: UseFormSetValue<CreateDispatchOrderData>;
  onRemove: (index: number) => void;
  DOGPago: "CONTADO" | "CANJE" | "CREDITO";
  details?: DispatchOrder["dispatchOrderU"];
  manualLotSelection: "MANUAL" | "AUTOMATICO";
}

export function DispatchOrderItemRow({
  orderId,
  field,
  index,
  control,
  setValue,
  onRemove,
  DOGPago,
  details,
  manualLotSelection,
}: DispatchOrderItemRowProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();
  const form = useFormContext<CreateDispatchOrderData>();

  // Watch form values
  const productoId = useWatch({
    control,
    name: `dispatchOrderU.${index}.DOUInvcaruniId`,
  });
  const cantidad = useWatch({
    control,
    name: `dispatchOrderU.${index}.DOUCantidad`,
  });
  const precioUnitario = useWatch({
    control,
    name: `dispatchOrderU.${index}.DOUVrUnitario`,
  });
  const descuento = useWatch({
    control,
    name: `dispatchOrderU.${index}.DOUDescuento`,
  });
  const tieneImpuesto = useWatch({
    control,
    name: `dispatchOrderU.${index}.DOUTieneImpuesto`,
  });
  const lote = useWatch({
    control,
    name: `dispatchOrderU.${index}.DOULote`,
  });
  const reservar = useWatch({
    control,
    name: `dispatchOrderU.${index}.DOUReservar`,
  });

  // Get item from details (if exists in DB)
  const existingItem = details?.[index];
  const itemExistsInDb = !!existingItem?.DOUId;
  // Use existing item's mode if it exists, otherwise use the current selection mode
  const itemModoSalida = existingItem?.DOUModoSalida || manualLotSelection;

  // Track if item is being added/updated
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [updatingFields, setUpdatingFields] = useState<Set<string>>(new Set());
  const previousValuesRef = useRef<{
    DOUCantidad?: number;
    DOUVrUnitario?: number;
    DOUDescuento?: number;
    DOUTieneImpuesto?: boolean;
    DOULote?: number | null;
    DOUReservar?: boolean;
  }>({});

  // Mutations
  const addItemMutation = useAddDispatchOrderItem();
  const updateItemMutation = useUpdateDispatchOrderItem();
  const deleteItemMutation = useDeleteDispatchOrderItem();

  // Get first almacen
  const { almacenId, isLoading: loadingAlmacen } = useFirstAlmacen();

  // Track selected product+lot combinations across all rows (includes DB items)
  const { getSelectedLotsForProduct } = useSelectedProductLots(
    control,
    index,
    details
  );

  // Get excluded lots for this product
  const excludedLots = useMemo(() => {
    if (itemModoSalida !== "MANUAL" || !productoId) return [];
    return getSelectedLotsForProduct(productoId);
  }, [productoId, getSelectedLotsForProduct, itemModoSalida]);

  // Store selected product info for manual mode (needed when lot is selected later)
  const selectedProductRef = useRef<{
    CKId: number;
    precio: number;
  } | null>(null);

  // Handle product selection
  // In AUTOMATIC mode: add item to DB immediately
  // In MANUAL mode: just save product info, wait for lot selection
  const handleProductSelect = useCallback(
    async (producto: any) => {
      if (!producto || !producto.CKId) return;

      // Auto-fill price based on payment type
      const precio =
        DOGPago === "CONTADO"
          ? Number(producto.CKPrecioPublico)
          : Number(producto.CKPrecioVenta1);

      setValue(`dispatchOrderU.${index}.DOUVrUnitario`, precio, {
        shouldValidate: true,
        shouldDirty: true,
      });

      // In manual mode, just save product info and wait for lot selection
      if (manualLotSelection === "MANUAL") {
        selectedProductRef.current = { CKId: producto.CKId, precio };
        // Don't add to DB yet - wait for lot selection
        return;
      }

      // In automatic mode, add to DB immediately
      setIsAddingItem(true);
      try {
        const currentCantidad = cantidad || 1;
        const currentDescuento = descuento || 0;
        const currentTieneImpuesto = tieneImpuesto ?? true;
        const currentReservar = reservar ?? false;

        await addItemMutation.mutateAsync({
          orderId,
          itemData: {
            DOUInvcaruniId: producto.CKId,
            DOUCantidad: currentCantidad,
            DOUVrUnitario: precio,
            DOUDescuento: currentDescuento,
            DOUTieneImpuesto: currentTieneImpuesto,
            DOULote: null,
            DOUModoSalida: manualLotSelection,
            DOUReservar: currentReservar,
          },
        });

        // Refresh dispatch order to get updated items
        await queryClient.invalidateQueries({
          queryKey: queries.keys.detail(orderId),
        });

        toast({
          title: "Item added",
          description: "Product has been added to the order",
        });
      } catch (error: any) {
        const errorMessage = error.message || "Failed to add item";

        // Set error on the product field
        form.setError(`dispatchOrderU.${index}.DOUInvcaruniId`, {
          type: "server",
          message: errorMessage,
        });

        toast({
          title: "Error adding item",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setIsAddingItem(false);
      }
    },
    [
      DOGPago,
      setValue,
      index,
      manualLotSelection,
      cantidad,
      descuento,
      tieneImpuesto,
      reservar,
      addItemMutation,
      orderId,
      queryClient,
      queries,
      toast,
      form,
    ]
  );

  // Handle lot selection in manual mode - add item to DB when lot is selected
  const handleLotSelectInManualMode = useCallback(
    async (selectedLote: number | null) => {
      // Only proceed if we have product info saved and a lot is selected
      if (!selectedProductRef.current || !selectedLote) return;
      if (itemExistsInDb) return; // Item already in DB, use regular update

      setIsAddingItem(true);
      try {
        const currentCantidad = cantidad || 1;
        const currentDescuento = descuento || 0;
        const currentTieneImpuesto = tieneImpuesto ?? true;
        const currentReservar = reservar ?? false;

        await addItemMutation.mutateAsync({
          orderId,
          itemData: {
            DOUInvcaruniId: selectedProductRef.current.CKId,
            DOUCantidad: currentCantidad,
            DOUVrUnitario: selectedProductRef.current.precio,
            DOUDescuento: currentDescuento,
            DOUTieneImpuesto: currentTieneImpuesto,
            DOULote: selectedLote,
            DOUModoSalida: "MANUAL",
            DOUReservar: currentReservar,
          },
        });

        // Clear the saved product info
        selectedProductRef.current = null;

        // Refresh dispatch order to get updated items
        await queryClient.invalidateQueries({
          queryKey: queries.keys.detail(orderId),
        });

        toast({
          title: "Item added",
          description: "Product has been added to the order",
        });
      } catch (error: any) {
        const errorMessage = error.message || "Failed to add item";

        // Set error on the lot field
        form.setError(`dispatchOrderU.${index}.DOULote`, {
          type: "server",
          message: errorMessage,
        });

        toast({
          title: "Error adding item",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setIsAddingItem(false);
      }
    },
    [
      itemExistsInDb,
      cantidad,
      descuento,
      tieneImpuesto,
      addItemMutation,
      orderId,
      queryClient,
      queries,
      toast,
      form,
      index,
    ]
  );

  // Handle field update (called by debounce hook or immediately for checkbox/lot)
  const handleFieldUpdate = useCallback(
    async (
      fieldName:
        | "DOUCantidad"
        | "DOUVrUnitario"
        | "DOUDescuento"
        | "DOUTieneImpuesto"
        | "DOULote"
        | "DOUReservar",
      newValue: number | boolean | null
    ) => {
      if (!itemExistsInDb || !existingItem?.DOUId) return;

      // Get server value to compare and for revert
      const serverValue = existingItem[fieldName as keyof typeof existingItem];

      // Handle boolean fields differently (DOUTieneImpuesto, DOUReservar)
      if (fieldName === "DOUTieneImpuesto" || fieldName === "DOUReservar") {
        const serverBooleanValue = serverValue as boolean | undefined;
        // Skip if value hasn't changed from server
        if (serverBooleanValue === newValue) return;
      } else {
        const serverNumericValue =
          serverValue !== null && serverValue !== undefined
            ? Number(serverValue)
            : null;
        // Skip if value hasn't changed from server
        if (serverNumericValue === newValue) return;
      }

      // Store server value for revert (not form value, since form already has new value)
      if (fieldName === "DOUTieneImpuesto" || fieldName === "DOUReservar") {
        previousValuesRef.current[
          fieldName as keyof typeof previousValuesRef.current
        ] = serverValue as boolean | undefined as any;
      } else {
        const serverNumericValue =
          serverValue !== null && serverValue !== undefined
            ? Number(serverValue)
            : null;
        previousValuesRef.current[
          fieldName as keyof typeof previousValuesRef.current
        ] = serverNumericValue as any;
      }

      setUpdatingFields((prev) => new Set(prev).add(fieldName));

      try {
        const updateData: any = {};
        updateData[fieldName] = newValue;

        await updateItemMutation.mutateAsync({
          orderId,
          itemId: existingItem.DOUId,
          updateData,
        });

        // Clear any existing error on successful update
        form.clearErrors(`dispatchOrderU.${index}.${fieldName}` as any);

        // Refresh dispatch order
        await queryClient.invalidateQueries({
          queryKey: queries.keys.detail(orderId),
        });
      } catch (error: any) {
        // Revert to previous value
        const previousValue =
          previousValuesRef.current[
            fieldName as keyof typeof previousValuesRef.current
          ];
        if (previousValue !== undefined) {
          setValue(
            `dispatchOrderU.${index}.${fieldName}` as any,
            previousValue as any,
            {
              shouldValidate: false,
            }
          );
        }

        // Set error on the specific field so it shows under the input
        const errorMessage = error.message || "Failed to update field";
        form.setError(`dispatchOrderU.${index}.${fieldName}` as any, {
          type: "server",
          message: errorMessage,
        });

        // Also show toast for visibility
        toast({
          title: "Error updating field",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setUpdatingFields((prev) => {
          const next = new Set(prev);
          next.delete(fieldName);
          return next;
        });
      }
    },
    [
      itemExistsInDb,
      existingItem,
      updateItemMutation,
      orderId,
      queryClient,
      queries,
      setValue,
      index,
      toast,
      form,
    ]
  );

  // Handle item deletion
  const handleDelete = useCallback(async () => {
    if (!itemExistsInDb || !existingItem?.DOUId) {
      // If not in DB, just remove from form
      onRemove(index);
      return;
    }

    try {
      await deleteItemMutation.mutateAsync({
        orderId,
        itemId: existingItem.DOUId,
      });

      // Refresh dispatch order
      await queryClient.invalidateQueries({
        queryKey: queries.keys.detail(orderId),
      });

      toast({
        title: "Item deleted",
        description: "Item has been removed from the order",
      });
    } catch (error: any) {
      toast({
        title: "Error deleting item",
        description: error.message || "Failed to delete item",
        variant: "destructive",
      });
    }
  }, [
    itemExistsInDb,
    existingItem,
    deleteItemMutation,
    orderId,
    queryClient,
    queries,
    onRemove,
    index,
    toast,
  ]);

  // Check if field is updating
  const isFieldUpdating = (fieldName: string) => updatingFields.has(fieldName);

  // Debounced update handler for numeric fields
  const handleDebouncedUpdate = useCallback(
    async (
      fieldName: "DOUCantidad" | "DOUVrUnitario" | "DOUDescuento",
      value: number
    ) => {
      await handleFieldUpdate(fieldName, value);
    },
    [handleFieldUpdate]
  );

  // Setup debounced updates for numeric fields (600ms delay)
  useDebouncedFieldUpdate({
    control,
    index,
    fieldName: "DOUCantidad",
    serverValue: existingItem?.DOUCantidad
      ? Number(existingItem.DOUCantidad)
      : undefined,
    itemExistsInDb,
    onUpdate: handleDebouncedUpdate,
    delayMs: 600,
  });

  useDebouncedFieldUpdate({
    control,
    index,
    fieldName: "DOUVrUnitario",
    serverValue: existingItem?.DOUVrUnitario
      ? Number(existingItem.DOUVrUnitario)
      : undefined,
    itemExistsInDb,
    onUpdate: handleDebouncedUpdate,
    delayMs: 600,
  });

  useDebouncedFieldUpdate({
    control,
    index,
    fieldName: "DOUDescuento",
    serverValue: existingItem?.DOUDescuento
      ? Number(existingItem.DOUDescuento)
      : undefined,
    itemExistsInDb,
    onUpdate: handleDebouncedUpdate,
    delayMs: 600,
  });

  return (
    <TableRow key={field.id}>
      {/* Product Field - Show selector if new, show name if exists */}
      <TableCell>
        {itemExistsInDb ? (
          <div className="flex items-center gap-2">
            {existingItem.invcaruni?.CKDescripcion || "Unknown Product"}
            {isAddingItem && <Loader2 className="h-4 w-4 animate-spin" />}
          </div>
        ) : (
          <FormField
            control={control}
            name={`dispatchOrderU.${index}.DOUInvcaruniId`}
            render={({ field: formField }) => (
              <ProductoSelector
                field={formField}
                initialProduct={null}
                onProductSelect={handleProductSelect}
              />
            )}
          />
        )}
      </TableCell>

      {/* Lot Field - Show selector if manual (and not yet in DB), show text if auto or already saved */}
      <TableCell>
        {itemModoSalida === "MANUAL" && !itemExistsInDb ? (
          // Manual mode and item not yet in DB - show selector
          <FormField
            control={control}
            name={`dispatchOrderU.${index}.DOULote`}
            render={({ field: formField }) => {
              // Convert null to undefined for LotSelector
              const lotField = {
                value: formField.value ?? undefined,
                onChange: (value: number | undefined) => {
                  formField.onChange(value ?? null);

                  if (value && selectedProductRef.current) {
                    // Item doesn't exist yet but we have product selected
                    // Add the item to DB now that we have both product and lot
                    handleLotSelectInManualMode(value);
                  }
                },
              };

              return (
                <LotSelector
                  field={lotField}
                  productoId={productoId}
                  almacenId={almacenId}
                  excludedLots={excludedLots}
                  isLoadingAlmacen={loadingAlmacen}
                  disabled={isAddingItem}
                />
              );
            }}
          />
        ) : (
          // Item exists in DB (manual or auto) - show lot as read-only text
          <div className="text-sm text-muted-foreground">
            {existingItem?.DOULote ? `Lot ${existingItem.DOULote}` : "-"}
          </div>
        )}
      </TableCell>

      {/* Quantity Input */}
      <TableCell>
        <FormField
          control={control}
          name={`dispatchOrderU.${index}.DOUCantidad`}
          render={({ field: formField }) => (
            <FormItem>
              <FormControl>
                <div className="relative">
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                    {...formField}
                    disabled={isFieldUpdating("DOUCantidad")}
                    onChange={(e) => {
                      formField.onChange(parseFloat(e.target.value) || 0);
                      // Clear any existing server error when user types
                      form.clearErrors(`dispatchOrderU.${index}.DOUCantidad`);
                    }}
                  />
                  {isFieldUpdating("DOUCantidad") && (
                    <Loader2 className="absolute right-2 top-2 h-4 w-4 animate-spin" />
                  )}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </TableCell>

      {/* Unit Price Input */}
      <TableCell>
        <FormField
          control={control}
          name={`dispatchOrderU.${index}.DOUVrUnitario`}
          render={({ field: formField }) => (
            <FormItem>
              <FormControl>
                <div className="relative">
                  <Input
                    type="number"
                    min="0"
                    placeholder="0.00"
                    {...formField}
                    disabled={isFieldUpdating("DOUVrUnitario")}
                    onChange={(e) => {
                      formField.onChange(parseFloat(e.target.value) || 0);
                      // Clear any existing server error when user types
                      form.clearErrors(`dispatchOrderU.${index}.DOUVrUnitario`);
                    }}
                  />
                  {isFieldUpdating("DOUVrUnitario") && (
                    <Loader2 className="absolute right-2 top-2 h-4 w-4 animate-spin" />
                  )}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </TableCell>

      {/* Discount Input */}
      <TableCell>
        <FormField
          control={control}
          name={`dispatchOrderU.${index}.DOUDescuento`}
          render={({ field: formField }) => (
            <FormItem>
              <FormControl>
                <div className="relative">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    {...formField}
                    disabled={isFieldUpdating("DOUDescuento")}
                    onChange={(e) => {
                      formField.onChange(parseFloat(e.target.value) || 0);
                      // Clear any existing server error when user types
                      form.clearErrors(`dispatchOrderU.${index}.DOUDescuento`);
                    }}
                  />
                  {isFieldUpdating("DOUDescuento") && (
                    <Loader2 className="absolute right-2 top-2 h-4 w-4 animate-spin" />
                  )}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </TableCell>

      {/* Has VAT Checkbox */}
      <TableCell>
        <FormField
          control={control}
          name={`dispatchOrderU.${index}.DOUTieneImpuesto`}
          render={({ field: formField }) => (
            <FormItem className="flex items-center justify-center">
              <FormControl>
                <Checkbox
                  checked={formField.value}
                  disabled={isFieldUpdating("DOUTieneImpuesto")}
                  onCheckedChange={(checked) => {
                    formField.onChange(checked);
                    if (itemExistsInDb && existingItem?.DOUId) {
                      handleFieldUpdate("DOUTieneImpuesto", checked as boolean);
                    }
                  }}
                />
              </FormControl>
            </FormItem>
          )}
        />
      </TableCell>

      {/* Reserve Checkbox */}
      <TableCell>
        <FormField
          control={control}
          name={`dispatchOrderU.${index}.DOUReservar`}
          render={({ field: formField }) => (
            <FormItem className="flex items-center justify-center">
              <FormControl>
                <Checkbox
                  checked={formField.value ?? false}
                  disabled={
                    isFieldUpdating("DOUReservar") ||
                    !lote ||
                    (!itemExistsInDb && !selectedProductRef.current)
                  }
                  onCheckedChange={(checked) => {
                    formField.onChange(checked);
                    if (itemExistsInDb && existingItem?.DOUId) {
                      handleFieldUpdate("DOUReservar", checked as boolean);
                    }
                  }}
                />
              </FormControl>
            </FormItem>
          )}
        />
      </TableCell>

      {/* Remove Button */}
      <TableCell>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleDelete}
          disabled={deleteItemMutation.isPending}
        >
          {deleteItemMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4 text-destructive" />
          )}
        </Button>
      </TableCell>
    </TableRow>
  );
}
