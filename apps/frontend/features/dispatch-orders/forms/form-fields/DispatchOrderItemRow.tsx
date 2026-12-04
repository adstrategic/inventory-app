"use client";

import { useCallback, useMemo, useState, useRef, useEffect } from "react";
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
import type { DispatchOrderFormData } from "../../schemas/dispatch-order-schema";
import { dispatchOrderItemSchema } from "../../schemas/dispatch-order-schema";
import { ProductoSelector } from "@/components/shared/selectors/producto-selector";
import { LotSelector } from "@/components/shared/selectors/LotSelector";
import { DispatchAsProductCell } from "./DispatchAsProductCell";
import { SelectedLotLabel } from "@/components/shared/selectors/SelectedLotLabel";
import { useFirstAlmacen } from "../../hooks/useFirstAlmacen";
import type {
  DispatchOrder,
  ServerDispatchOrderItem,
} from "../../types/server-types";
import { useCostoPromedio } from "@/features/movements/hooks/useCostoPromedio";
import { useDebouncedFieldUpdate } from "../hooks/useDebouncedFieldUpdate";
import { DispatchOrderItemUpdateError } from "../errors/DispatchOrderItemUpdateError";
import { useDispatchOrderItemsFlush } from "../context/DispatchOrderItemsFlushContext";
import {
  useAddDispatchOrderItem,
  useUpdateDispatchOrderItem,
  useDeleteDispatchOrderItem,
} from "../../hooks/useDispatchOrders";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useDispatchOrderQueries } from "../../services/dispatch-order-api";
import { NumericFormat } from "react-number-format";
import { numericFormatSelectAllIfZero } from "@/lib/numeric-format";

interface DispatchOrderItemRowProps {
  orderId: number;
  field: FieldArrayWithId<DispatchOrderFormData, "dispatchOrderU", "id">;
  index: number;
  control: Control<DispatchOrderFormData>;
  setValue: UseFormSetValue<DispatchOrderFormData>;
  onRemove: (index: number) => void;
  DOGPago: "CONTADO" | "CANJE" | "CREDITO";
  details?: DispatchOrder["dispatchOrderU"];
  /** Resolved by DOUId from parent so row order is preserved when form order differs from server order */
  existingItem?: ServerDispatchOrderItem;
  manualLotSelection: "MANUAL" | "AUTOMATICO";
  /** EMITTED order: every item is reserved automatically, so the Reserve checkbox is hidden. */
  isEmitted?: boolean;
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
  existingItem: existingItemProp,
  manualLotSelection,
  isEmitted = false,
}: DispatchOrderItemRowProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();
  const form = useFormContext<DispatchOrderFormData>();
  const { registerRowFlush, unregisterRowFlush } = useDispatchOrderItemsFlush();
  const inFlightUpdateRef = useRef<Promise<void> | null>(null);

  // Use existingItem from parent (resolved by DOUId); fallback to details?.[index] for backward compatibility
  const existingItem = existingItemProp ?? details?.[index];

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
  const nroDocumento = useWatch({
    control,
    name: `dispatchOrderU.${index}.DOUNroDocumento`,
  });
  const reservar = useWatch({
    control,
    name: `dispatchOrderU.${index}.DOUReservar`,
  });

  const itemExistsInDb = !!existingItem?.DOUId;
  // Use existing item's mode if it exists, otherwise use the current selection mode
  const itemModoSalida = existingItem?.DOUModoSalida || manualLotSelection;

  // Track if item is being added/updated
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [updatingFields, setUpdatingFields] = useState<Set<string>>(new Set());
  const [priceWarning, setPriceWarning] = useState<string | null>(null);
  const formatWeightKg = useCallback((value: number) => value.toFixed(2), []);

  // Mutations
  const addItemMutation = useAddDispatchOrderItem();
  const updateItemMutation = useUpdateDispatchOrderItem();
  const deleteItemMutation = useDeleteDispatchOrderItem();

  // Get first almacen
  const { almacenId, isLoading: loadingAlmacen } = useFirstAlmacen();

  // Fetch average cost for validation on initial load
  const { costoPromedio } = useCostoPromedio({
    productoId: existingItem?.DOUInvcaruniId,
    almacenId: almacenId,
  });

  // Validate price on initial load and when values change
  useEffect(() => {
    if (!itemExistsInDb || !existingItem) return;

    const currentPrice = existingItem.DOUVrUnitario;

    // Check if price <= 0 - Set form error
    if (currentPrice <= 0) {
      form.setError(`dispatchOrderU.${index}.DOUVrUnitario` as any, {
        type: "custom",
        message: "Unit price must be greater than 0",
      });
    } else {
      // Clear error if price is valid
      form.clearErrors(`dispatchOrderU.${index}.DOUVrUnitario` as any);
    }

    // Check if price < average cost - Set warning
    if (costoPromedio > 0 && currentPrice > 0 && currentPrice < costoPromedio) {
      setPriceWarning(
        `Unit price is less than average cost (${costoPromedio})`,
      );
    } else {
      setPriceWarning(null);
    }
  }, [itemExistsInDb, existingItem?.DOUVrUnitario, costoPromedio, index]);

  // Store selected product info for manual mode (needed when lot is selected later)
  const selectedProductRef = useRef<{
    CKId: number;
    precio: number;
    pesoPromedioKg: number;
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
      const pesoPromedioKg = Number(producto.CKPesoPromedioKg ?? 0);

      setValue(`dispatchOrderU.${index}.DOUVrUnitario`, precio, {
        shouldValidate: true,
        shouldDirty: true,
      });

      // In manual mode, just save product info and wait for lot selection
      if (manualLotSelection === "MANUAL") {
        selectedProductRef.current = {
          CKId: producto.CKId,
          precio,
          pesoPromedioKg,
        };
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
            DOUNroDocumento: null,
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
    ],
  );

  // Handle lot selection in manual mode
  const handleLotSelectInManualMode = useCallback(
    async (selectedLoteObj: { lote: string; nroDocumento: string } | null) => {
      if (!selectedProductRef.current || !selectedLoteObj) return;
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
            DOULote: selectedLoteObj.lote,
            DOUNroDocumento: selectedLoteObj.nroDocumento,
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
    ],
  );

  const throwFieldUpdateError = useCallback(
    (fieldName: string, message: string) => {
      form.setError(`dispatchOrderU.${index}.${fieldName}` as any, {
        type: "validation",
        message,
      });

      throw new DispatchOrderItemUpdateError(index, fieldName, message);
    },
    [form, index],
  );

  const executeFieldUpdate = useCallback(
    async (
      fieldName:
        | "DOUCantidad"
        | "DOUPallets"
        | "DOUVrUnitario"
        | "DOUDescuento"
        | "DOUTieneImpuesto"
        | "DOUDispatchAsInvcaruniId"
        | "DOUReservar",
      newValue: any,
    ) => {
      if (!itemExistsInDb || !existingItem?.DOUId) return;

      // Dispatch-as and pallets are optional: null clears them, which is a valid update.
      const isClearable =
        fieldName === "DOUDispatchAsInvcaruniId" || fieldName === "DOUPallets";

      if (
        !isClearable &&
        (newValue === "" || newValue === null || newValue === undefined)
      ) {
        throwFieldUpdateError(fieldName, "Value is required");
      }

      const validation = validateField(fieldName, newValue);
      if (!validation.success) {
        const errorMessage =
          validation.error instanceof z.ZodError
            ? validation.error.errors[0]?.message || "Invalid value"
            : "Invalid value";

        throwFieldUpdateError(fieldName, errorMessage);
      }

      form.clearErrors(`dispatchOrderU.${index}.${fieldName}` as any);

      const parsedValue = validation.data;

      if (fieldName === "DOUCantidad") {
        if (!parsedValue || parsedValue <= 0) {
          throwFieldUpdateError(fieldName, "Quantity must be greater than 0");
        }
      }

      if (fieldName === "DOUVrUnitario" || fieldName === "DOUDescuento") {
        if (
          parsedValue === undefined ||
          parsedValue === null ||
          isNaN(parsedValue)
        ) {
          throwFieldUpdateError(fieldName, "Invalid value");
        }
      }

      // Compare against what the server really stores (numbers can arrive as strings,
      // and the reserved flag is DOUReservado on the server) so we never send a PATCH
      // when nothing actually changed.
      const serverValue: unknown =
        fieldName === "DOUReservar"
          ? existingItem.DOUReservado
          : existingItem[fieldName as keyof typeof existingItem];
      const isNumericField =
        (fieldName === "DOUPallets" &&
          serverValue != null &&
          parsedValue != null) ||
        fieldName === "DOUCantidad" ||
        fieldName === "DOUVrUnitario" ||
        fieldName === "DOUDescuento";
      const unchanged = isNumericField
        ? Number(serverValue) === Number(parsedValue)
        : (serverValue ?? null) === (parsedValue ?? null);
      if (unchanged) return;

      setUpdatingFields((prev) => new Set(prev).add(fieldName));

      try {
        const updateData: Record<string, unknown> = {};
        updateData[fieldName] = parsedValue;

        if (fieldName === "DOUVrUnitario") {
          setPriceWarning(null);
        }

        const result = await updateItemMutation.mutateAsync({
          orderId,
          itemId: existingItem.DOUId,
          updateData,
        });

        if (result.warnings) {
          const priceWarningItem = result.warnings.find(
            (w) => w.field === "DOUVrUnitario",
          );
          if (priceWarningItem) {
            setPriceWarning(priceWarningItem.message);
          } else {
            setPriceWarning(null);
          }
        } else {
          setPriceWarning(null);
        }

        form.clearErrors(`dispatchOrderU.${index}.${fieldName}` as any);

        await queryClient.invalidateQueries({
          queryKey: queries.keys.detail(orderId),
        });
      } catch (error: any) {
        const errorMessage = error.message || "Failed to update field";
        const isCumulativeLotQuantityError =
          fieldName === "DOUCantidad" &&
          typeof errorMessage === "string" &&
          errorMessage.toLowerCase().includes("requested total") &&
          errorMessage.toLowerCase().includes("in this order");

        const targetField = isCumulativeLotQuantityError
          ? "DOUCantidad"
          : fieldName;

        form.setError(`dispatchOrderU.${index}.${targetField}` as any, {
          type: "server",
          message: errorMessage,
        });

        toast({
          title: "Error updating field",
          description: errorMessage,
          variant: "destructive",
        });

        throw new DispatchOrderItemUpdateError(
          index,
          targetField,
          errorMessage,
        );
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
      throwFieldUpdateError,
    ],
  );

  const runFieldUpdate = useCallback(
    async (
      fieldName:
        | "DOUCantidad"
        | "DOUPallets"
        | "DOUVrUnitario"
        | "DOUDescuento"
        | "DOUTieneImpuesto"
        | "DOUDispatchAsInvcaruniId"
        | "DOUReservar",
      newValue: any,
      options?: { suppressError?: boolean },
    ) => {
      const updatePromise = executeFieldUpdate(fieldName, newValue);
      inFlightUpdateRef.current = updatePromise;

      try {
        await updatePromise;
      } catch (error) {
        if (!options?.suppressError) {
          throw error;
        }
      } finally {
        if (inFlightUpdateRef.current === updatePromise) {
          inFlightUpdateRef.current = null;
        }
      }
    },
    [executeFieldUpdate],
  );

  const handleFieldUpdate = useCallback(
    async (
      fieldName:
        | "DOUCantidad"
        | "DOUPallets"
        | "DOUVrUnitario"
        | "DOUDescuento"
        | "DOUTieneImpuesto"
        | "DOUDispatchAsInvcaruniId"
        | "DOUReservar",
      newValue: any,
    ) => {
      await runFieldUpdate(fieldName, newValue, { suppressError: true });
    },
    [runFieldUpdate],
  );

  const handleDebouncedUpdate = useCallback(
    async (
      fieldName:
        | "DOUCantidad"
        | "DOUPallets"
        | "DOUVrUnitario"
        | "DOUDescuento",
      value: any,
    ) => {
      await runFieldUpdate(fieldName, value, { suppressError: true });
    },
    [runFieldUpdate],
  );

  const handleFlushUpdate = useCallback(
    async (
      fieldName:
        | "DOUCantidad"
        | "DOUPallets"
        | "DOUVrUnitario"
        | "DOUDescuento",
      value: any,
    ) => {
      await runFieldUpdate(fieldName, value);
    },
    [runFieldUpdate],
  );

  const cantidadDebounce = useDebouncedFieldUpdate({
    control,
    index,
    fieldName: "DOUCantidad",
    serverValue: existingItem?.DOUCantidad,
    itemExistsInDb,
    onUpdate: handleDebouncedUpdate,
    onFlushUpdate: handleFlushUpdate,
    delayMs: 1500,
  });

  const palletsDebounce = useDebouncedFieldUpdate({
    control,
    index,
    fieldName: "DOUPallets",
    serverValue: existingItem?.DOUPallets,
    itemExistsInDb,
    onUpdate: handleDebouncedUpdate,
    onFlushUpdate: handleFlushUpdate,
    delayMs: 1500,
  });

  const precioDebounce = useDebouncedFieldUpdate({
    control,
    index,
    fieldName: "DOUVrUnitario",
    serverValue: existingItem?.DOUVrUnitario,
    itemExistsInDb,
    onUpdate: handleDebouncedUpdate,
    onFlushUpdate: handleFlushUpdate,
    delayMs: 1500,
  });

  const descuentoDebounce = useDebouncedFieldUpdate({
    control,
    index,
    fieldName: "DOUDescuento",
    serverValue: existingItem?.DOUDescuento,
    itemExistsInDb,
    onUpdate: handleDebouncedUpdate,
    onFlushUpdate: handleFlushUpdate,
    delayMs: 1500,
  });

  const flushRow = useCallback(async () => {
    if (inFlightUpdateRef.current) {
      await inFlightUpdateRef.current;
    }

    await Promise.all([
      cantidadDebounce.flushPendingUpdate(),
      palletsDebounce.flushPendingUpdate(),
      precioDebounce.flushPendingUpdate(),
      descuentoDebounce.flushPendingUpdate(),
    ]);
  }, [cantidadDebounce, palletsDebounce, precioDebounce, descuentoDebounce]);

  const hasPendingRowUpdates = useCallback(() => {
    return (
      cantidadDebounce.hasPendingUpdate() ||
      palletsDebounce.hasPendingUpdate() ||
      precioDebounce.hasPendingUpdate() ||
      descuentoDebounce.hasPendingUpdate() ||
      inFlightUpdateRef.current !== null
    );
  }, [cantidadDebounce, palletsDebounce, precioDebounce, descuentoDebounce]);

  useEffect(() => {
    if (!itemExistsInDb) {
      return;
    }

    const rowKey = existingItem?.DOUId
      ? `item-${existingItem.DOUId}`
      : `row-${field.id}`;

    registerRowFlush(rowKey, {
      flush: flushRow,
      hasPending: hasPendingRowUpdates,
    });

    return () => {
      unregisterRowFlush(rowKey);
    };
  }, [
    itemExistsInDb,
    existingItem?.DOUId,
    field.id,
    flushRow,
    hasPendingRowUpdates,
    registerRowFlush,
    unregisterRowFlush,
  ]);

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
  const avgWeightKg = Number(
    existingItem?.invcaruni?.CKPesoPromedioKg ??
      selectedProductRef.current?.pesoPromedioKg ??
      0,
  );
  const previewTotalWeightKg = avgWeightKg * Number(cantidad || 0);
  const totalWeightKg = Number(
    existingItem?.DOUPesoTotalKg ?? previewTotalWeightKg,
  );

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
                showLabel
                field={formField}
                initialProduct={null}
                onProductSelect={handleProductSelect}
              />
            )}
          />
        )}
      </TableCell>

      {/* Dispatch-as substitution: print another product's description to the client */}
      <TableCell>
        <DispatchAsProductCell
          currentProduct={existingItem?.dispatchAsInvcaruni ?? null}
          ownProductId={existingItem?.DOUInvcaruniId ?? 0}
          ownProductName={
            existingItem?.invcaruni?.CKDescripcion || "this product"
          }
          disabled={!itemExistsInDb || isAddingItem}
          isUpdating={updatingFields.has("DOUDispatchAsInvcaruniId")}
          onSave={(productId) =>
            runFieldUpdate("DOUDispatchAsInvcaruniId", productId)
          }
        />
      </TableCell>

      {/* Lot Field */}
      <TableCell>
        {showLotSelector ? (
          <FormField
            control={control}
            name={`dispatchOrderU.${index}.DOULote`}
            render={({ field: formField }) => {
              const lotField = {
                value:
                  lote && nroDocumento ? { lote, nroDocumento } : undefined,
                onChange: (
                  value: { lote: string; nroDocumento: string } | undefined,
                ) => {
                  if (value) {
                    formField.onChange(value.lote);
                    setValue(
                      `dispatchOrderU.${index}.DOUNroDocumento`,
                      value.nroDocumento,
                    );
                    if (selectedProductRef.current) {
                      handleLotSelectInManualMode(value);
                    }
                  } else {
                    formField.onChange(null);
                    setValue(`dispatchOrderU.${index}.DOUNroDocumento`, null);
                  }
                },
              };

              return (
                <LotSelector
                  field={lotField}
                  productoId={productoId}
                  almacenId={almacenId}
                  excludedLots={[]}
                  isLoadingAlmacen={loadingAlmacen}
                  disabled={isAddingItem}
                />
              );
            }}
          />
        ) : itemExistsInDb ? (
          // Covers both modes: a manually picked lot and one assigned by FIFO
          // in automatic mode both land here once the item is saved.
          <SelectedLotLabel
            lote={existingItem?.DOULote}
            nroDocumento={existingItem?.DOUNroDocumento}
            productoId={existingItem?.DOUInvcaruniId ?? productoId}
            almacenId={almacenId}
            className="block"
          />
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
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div className="relative">
                    <NumericFormat
                      value={field.value}
                      onValueChange={(values) => {
                        field.onChange(values.floatValue ?? null);
                      }}
                      placeholder="0,00"
                      disabled={isFieldUpdating("DOUCantidad")}
                      thousandSeparator="."
                      decimalSeparator=","
                      decimalScale={2}
                      customInput={Input}
                      {...numericFormatSelectAllIfZero(field.value)}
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

      {/* Pallets Input - optional; empty means documents use quantity / 70 */}
      <TableCell>
        {showEditableFields ? (
          <FormField
            control={control}
            name={`dispatchOrderU.${index}.DOUPallets`}
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div className="relative">
                    <NumericFormat
                      value={field.value ?? ""}
                      onValueChange={(values) => {
                        field.onChange(values.floatValue ?? null);
                      }}
                      placeholder="Auto"
                      disabled={isFieldUpdating("DOUPallets")}
                      thousandSeparator="."
                      decimalSeparator=","
                      decimalScale={2}
                      allowNegative={false}
                      customInput={Input}
                      aria-label="Pallets"
                    />
                    {isFieldUpdating("DOUPallets") && (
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
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div className="relative">
                    <NumericFormat
                      value={field.value}
                      onValueChange={(values) => {
                        field.onChange(values.floatValue ?? null);
                      }}
                      placeholder="0,00"
                      disabled={isFieldUpdating("DOUVrUnitario")}
                      thousandSeparator="."
                      decimalSeparator=","
                      decimalScale={2}
                      prefix="$"
                      customInput={Input}
                      {...numericFormatSelectAllIfZero(field.value)}
                    />
                    {isFieldUpdating("DOUVrUnitario") && (
                      <Loader2 className="absolute right-2 top-2 h-4 w-4 animate-spin" />
                    )}
                  </div>
                </FormControl>
                {priceWarning && (
                  <p className="text-sm font-medium text-amber-600 dark:text-amber-500 mt-1">
                    ⚠️ {priceWarning}
                    {costoPromedio > 0 ? ` (${costoPromedio.toFixed(2)})` : ""}
                  </p>
                )}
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
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div className="relative">
                    <NumericFormat
                      value={field.value}
                      onValueChange={(values) => {
                        field.onChange(values.floatValue ?? null);
                      }}
                      placeholder="0,00"
                      disabled={isFieldUpdating("DOUDescuento")}
                      thousandSeparator="."
                      decimalSeparator=","
                      decimalScale={2}
                      customInput={Input}
                      suffix="%"
                      {...numericFormatSelectAllIfZero(field.value)}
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
      {/* <TableCell>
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
      </TableCell> */}

      {/* Reserve Checkbox - Solo visible si está en DB */}
      <TableCell>
        {isEmitted ? (
          <div className="text-xs text-muted-foreground text-center">Auto</div>
        ) : showEditableFields ? (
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
        <div className="text-sm text-muted-foreground">
          {formatWeightKg(avgWeightKg)}
        </div>
      </TableCell>

      <TableCell>
        <div className="text-sm text-muted-foreground">
          {formatWeightKg(totalWeightKg)}
        </div>
      </TableCell>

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
