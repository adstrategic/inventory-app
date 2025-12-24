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
import { z } from "zod";
import type { CreateDispatchOrderData } from "../../schemas/dispatch-order-schema";
import { dispatchOrderItemSchema } from "../../schemas/dispatch-order-schema";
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

  // Helper to validate field value using Zod schema
  const validateField = useCallback((fieldName: string, value: any) => {
    try {
      const fieldSchema =
        dispatchOrderItemSchema.shape[
          fieldName as keyof typeof dispatchOrderItemSchema.shape
        ];
      if (!fieldSchema) return { success: true, data: value }; // No schema for this field

      const result = fieldSchema.safeParse(value);
      return result;
    } catch (error) {
      return { success: false, error };
    }
  }, []);

  // Handle product selection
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

        await queryClient.invalidateQueries({
          queryKey: queries.keys.detail(orderId),
        });

        toast({
          title: "Item added",
          description: "Product has been added to the order",
        });
      } catch (error: any) {
        const errorMessage = error.message || "Failed to add item";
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

  // Handle lot selection in manual mode
  const handleLotSelectInManualMode = useCallback(
    async (selectedLote: number | null) => {
      if (!selectedProductRef.current || !selectedLote) return;
      if (itemExistsInDb) return;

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

        selectedProductRef.current = null;

        await queryClient.invalidateQueries({
          queryKey: queries.keys.detail(orderId),
        });

        toast({
          title: "Item added",
          description: "Product has been added to the order",
        });
      } catch (error: any) {
        const errorMessage = error.message || "Failed to add item";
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
      reservar,
      addItemMutation,
      orderId,
      queryClient,
      queries,
      toast,
      form,
      index,
    ]
  );

  // Unified update handler
  const handleFieldUpdate = useCallback(
    async (
      fieldName:
        | "DOUCantidad"
        | "DOUVrUnitario"
        | "DOUDescuento"
        | "DOUTieneImpuesto"
        | "DOUReservar",
      newValue: any
    ) => {
      if (!itemExistsInDb || !existingItem?.DOUId) return;

      // 0. Check for empty value explicitly (to prevent Zod coercing "" to 0)
      if (newValue === "" || newValue === null || newValue === undefined)
        return;

      // 1. Zod Validation & Parsing
      const validation = validateField(fieldName, newValue);
      if (!validation.success) {
        // If invalid, just return (don't mutate).
        // The form already has the invalid value, so user sees what they typed.
        // We could optionally set an error state here if we wanted to show it immediately.
        return;
      }
      const parsedValue = validation.data;

      // 2. Business Logic Checks
      if (fieldName === "DOUCantidad") {
        // If quantity is 0 or undefined, DO NOT mutate
        if (!parsedValue || parsedValue <= 0) return;
      }

      // For other numeric fields, if they are undefined/NaN (empty string input), DO NOT mutate
      // But 0 IS allowed for Price/Discount
      if (fieldName === "DOUVrUnitario" || fieldName === "DOUDescuento") {
        if (
          parsedValue === undefined ||
          parsedValue === null ||
          isNaN(parsedValue)
        )
          return;
      }

      // 3. Check if value actually changed from server
      const serverValue = existingItem[fieldName as keyof typeof existingItem];
      // Simple equality check (works for primitives)
      if (serverValue === parsedValue) return;

      setUpdatingFields((prev) => new Set(prev).add(fieldName));

      try {
        const updateData: any = {};
        updateData[fieldName] = parsedValue;

        await updateItemMutation.mutateAsync({
          orderId,
          itemId: existingItem.DOUId,
          updateData,
        });

        form.clearErrors(`dispatchOrderU.${index}.${fieldName}` as any);

        await queryClient.invalidateQueries({
          queryKey: queries.keys.detail(orderId),
        });
      } catch (error: any) {
        // Revert logic could go here, but since we are using form state,
        // we might just want to show the error.
        // If we want to revert, we'd need the previous value.

        const errorMessage = error.message || "Failed to update field";
        form.setError(`dispatchOrderU.${index}.${fieldName}` as any, {
          type: "server",
          message: errorMessage,
        });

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
      validateField,
      updateItemMutation,
      orderId,
      queryClient,
      queries,
      form,
      index,
      toast,
    ]
  );

  // Debounced update for numeric fields
  const handleDebouncedUpdate = useCallback(
    async (
      fieldName: "DOUCantidad" | "DOUVrUnitario" | "DOUDescuento",
      value: any
    ) => {
      await handleFieldUpdate(fieldName, value);
    },
    [handleFieldUpdate]
  );

  // Setup debounced updates
  useDebouncedFieldUpdate({
    control,
    index,
    fieldName: "DOUCantidad",
    serverValue: existingItem?.DOUCantidad,
    itemExistsInDb,
    onUpdate: handleDebouncedUpdate,
    delayMs: 600,
  });

  useDebouncedFieldUpdate({
    control,
    index,
    fieldName: "DOUVrUnitario",
    serverValue: existingItem?.DOUVrUnitario,
    itemExistsInDb,
    onUpdate: handleDebouncedUpdate,
    delayMs: 600,
  });

  useDebouncedFieldUpdate({
    control,
    index,
    fieldName: "DOUDescuento",
    serverValue: existingItem?.DOUDescuento,
    itemExistsInDb,
    onUpdate: handleDebouncedUpdate,
    delayMs: 600,
  });

  // Handle item deletion
  const handleDelete = useCallback(async () => {
    if (!itemExistsInDb || !existingItem?.DOUId) {
      onRemove(index);
      return;
    }

    try {
      await deleteItemMutation.mutateAsync({
        orderId,
        itemId: existingItem.DOUId,
      });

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

  const isFieldUpdating = (fieldName: string) => updatingFields.has(fieldName);

  // Determinar qué mostrar según el modo y si está en DB
  // Modo automático: solo selector de productos (si no está en DB)
  // Modo manual: selector de productos + selector de lote (si no está en DB)
  // Si está en DB: mostrar todos los campos editables
  const showLotSelector = !itemExistsInDb && manualLotSelection === "MANUAL";
  const showEditableFields = itemExistsInDb;

  return (
    <TableRow key={field.id}>
      {/* Product Field */}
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

      {/* Lot Field */}
      <TableCell>
        {showLotSelector ? (
          <FormField
            control={control}
            name={`dispatchOrderU.${index}.DOULote`}
            render={({ field: formField }) => {
              const lotField = {
                value: formField.value ?? undefined,
                onChange: (value: number | undefined) => {
                  formField.onChange(value ?? null);
                  if (value && selectedProductRef.current) {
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
        ) : itemExistsInDb ? (
          <div className="text-sm text-muted-foreground">
            {existingItem?.DOULote ? `Lot ${existingItem.DOULote}` : "-"}
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">-</div>
        )}
      </TableCell>

      {/* Quantity Input - Solo visible si está en DB */}
      <TableCell>
        {showEditableFields ? (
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
        ) : (
          <div className="text-sm text-muted-foreground">-</div>
        )}
      </TableCell>

      {/* Unit Price Input - Solo visible si está en DB */}
      <TableCell>
        {showEditableFields ? (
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
        ) : (
          <div className="text-sm text-muted-foreground">-</div>
        )}
      </TableCell>

      {/* Discount Input - Solo visible si está en DB */}
      <TableCell>
        {showEditableFields ? (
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
        ) : (
          <div className="text-sm text-muted-foreground">-</div>
        )}
      </TableCell>

      {/* Has VAT Checkbox - Solo visible si está en DB */}
      <TableCell>
        {showEditableFields ? (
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
                        handleFieldUpdate("DOUTieneImpuesto", checked);
                      }
                    }}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        ) : (
          <div className="text-sm text-muted-foreground">-</div>
        )}
      </TableCell>

      {/* Reserve Checkbox - Solo visible si está en DB */}
      <TableCell>
        {showEditableFields ? (
          <FormField
            control={control}
            name={`dispatchOrderU.${index}.DOUReservar`}
            render={({ field: formField }) => (
              <FormItem className="flex items-center justify-center">
                <FormControl>
                  <Checkbox
                    checked={formField.value ?? false}
                    disabled={isFieldUpdating("DOUReservar")}
                    onCheckedChange={(checked) => {
                      formField.onChange(checked);
                      if (itemExistsInDb && existingItem?.DOUId) {
                        handleFieldUpdate("DOUReservar", checked);
                      }
                    }}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        ) : (
          <div className="text-sm text-muted-foreground">-</div>
        )}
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
