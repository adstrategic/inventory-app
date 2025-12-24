"use client";

import { useCallback, useState } from "react";
import {
  Control,
  FieldArrayWithId,
  useFormContext,
  UseFormSetValue,
  useWatch,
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
import { Trash2, Loader2 } from "lucide-react";
import {
  updateFacturaItemSchema,
  type CreateFacturaData,
} from "../../schemas/factura-schema";
import { ProductoSelectorGroup999 } from "./ProductoSelectorGroup999";
import { Factura } from "../../types/server-types";
import {
  useAddFacturaItem,
  useUpdateFacturaItem,
  useDeleteFacturaItem,
} from "../../hooks/useFacturas";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useFacturaQueries } from "../../services/factura-api";
import { useDebouncedFieldUpdate } from "../hooks/useDebouncedFieldUpdate";

interface FacturaItemRowProps {
  facturaId: number;
  field: FieldArrayWithId<CreateFacturaData, "facturau", "id">;
  index: number;
  control: Control<CreateFacturaData>;
  setValue: UseFormSetValue<CreateFacturaData>;
  onRemove: (index: number) => void;
  details?: Factura["facturau"];
  dbItemId?: number; // FUId del item en la DB, si existe
}

/**
 * Componente simplificado para item de factura manual
 * Solo permite 1 item del grupo 999, cantidad siempre es 1 (read-only)
 */
export function FacturaItemRow({
  facturaId,
  field,
  index,
  control,
  setValue,
  onRemove,
  details,
  dbItemId,
}: FacturaItemRowProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  // Get item from details (if exists in DB)
  // Buscar por FUId si está disponible, sino por índice
  const existingItem = details?.[index];
  const itemExistsInDb = !!existingItem?.FUId;
  const form = useFormContext<CreateFacturaData>();

  // Watch form values (solo si no es un item de la DB)
  const formProductoId = useWatch({
    control,
    name: `facturau.${index}.FUInvcaruniId`,
  });
  const formPrecioUnitario = useWatch({
    control,
    name: `facturau.${index}.FUVrUnitario`,
  });

  // Usar valores del item de la DB si existe, sino usar valores del formulario
  const productoId = itemExistsInDb
    ? existingItem.FUInvcaruniId
    : formProductoId;
  const precioUnitario = itemExistsInDb
    ? existingItem.FUVrUnitario
    : formPrecioUnitario;

  // Track if item is being added/updated
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [isUpdatingItem, setIsUpdatingItem] = useState(false);

  // Mutations
  const addItemMutation = useAddFacturaItem();
  const updateItemMutation = useUpdateFacturaItem();
  const deleteItemMutation = useDeleteFacturaItem();

  // Handle product selection
  const handleProductSelect = useCallback(
    async (producto: any) => {
      if (!producto || !producto.CKId) return;

      // Auto-fill price (use public price for manual invoices)
      const precio = Number(producto.CKPrecioPublico);

      setValue(`facturau.${index}.FUVrUnitario`, precio, {
        shouldValidate: true,
        shouldDirty: true,
      });

      // If item doesn't exist in DB, add it
      if (!itemExistsInDb) {
        setIsAddingItem(true);
        try {
          await addItemMutation.mutateAsync({
            facturaId,
            itemData: {
              FUInvcaruniId: producto.CKId,
              FUVrUnitario: precio,
            },
          });

          await queryClient.invalidateQueries({
            queryKey: queries.keys.detail(facturaId),
          });

          toast({
            title: "Item added",
            description: "The item has been added to the invoice",
          });
        } catch (error: any) {
          toast({
            title: "Error adding item",
            description: error.message || "Failed to add item",
            variant: "destructive",
          });
        } finally {
          setIsAddingItem(false);
        }
      }
    },
    [
      facturaId,
      index,
      setValue,
      itemExistsInDb,
      addItemMutation,
      queryClient,
      queries,
      toast,
    ]
  );

  // Handle price update (debounced)
  const handlePriceChange = useCallback(
    async (newPrice: any) => {
      if (!itemExistsInDb || !existingItem?.FUId) return;

      if (newPrice === "" || newPrice === null || newPrice === undefined)
        return;

      setIsUpdatingItem(true);
      try {
        const validatedData = updateFacturaItemSchema.safeParse({
          FUVrUnitario: newPrice,
        });

        if (!validatedData.success) {
          throw new Error(validatedData.error.issues[0].message);
        }

        form.clearErrors(`facturau.${index}.FUVrUnitario`);

        await updateItemMutation.mutateAsync({
          facturaId,
          itemId: existingItem.FUId,
          updateData: {
            FUVrUnitario: validatedData.data.FUVrUnitario,
          },
        });

        await queryClient.invalidateQueries({
          queryKey: queries.keys.detail(facturaId),
        });

        toast({
          title: "Item updated",
          description: "The item has been updated",
        });
      } catch (error: any) {
        const errorMessage = error.message || "Failed to update item";
        form.setError(`facturau.${index}.FUVrUnitario`, {
          type: "server",
          message: errorMessage,
        });
        toast({
          title: "Error updating item",
          description: error.message || "Failed to update item",
          variant: "destructive",
        });
      } finally {
        setIsUpdatingItem(false);
      }
    },
    [
      facturaId,
      itemExistsInDb,
      existingItem,
      updateItemMutation,
      queryClient,
      queries,
      toast,
    ]
  );

  const handleDebouncedUpdate = useCallback(
    async (fieldName: "FUVrUnitario", value: any) => {
      await handlePriceChange(value);
    },
    [handlePriceChange]
  );

  useDebouncedFieldUpdate({
    control,
    index,
    fieldName: "FUVrUnitario",
    serverValue: existingItem?.FUVrUnitario,
    itemExistsInDb,
    onUpdate: handleDebouncedUpdate,
    delayMs: 600,
  });

  // Handle item deletion
  const handleDelete = useCallback(async () => {
    if (!itemExistsInDb || !existingItem?.FUId) {
      // If not in DB, just remove from form
      onRemove(index);
      return;
    }

    try {
      await deleteItemMutation.mutateAsync({
        facturaId,
        itemId: existingItem.FUId,
      });

      await queryClient.invalidateQueries({
        queryKey: queries.keys.detail(facturaId),
      });

      toast({
        title: "Item deleted",
        description: "The item has been removed from the invoice",
      });
    } catch (error: any) {
      toast({
        title: "Error deleting item",
        description: error.message || "Failed to delete item",
        variant: "destructive",
      });
    }
  }, [
    facturaId,
    itemExistsInDb,
    existingItem,
    deleteItemMutation,
    queryClient,
    queries,
    toast,
    onRemove,
    index,
  ]);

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
            name={`facturau.${index}.FUInvcaruniId`}
            render={({ field: formField }) => (
              <ProductoSelectorGroup999
                field={formField}
                initialProduct={null}
                onProductSelect={handleProductSelect}
              />
            )}
          />
        )}
      </TableCell>

      {/* Quantity Field - Read-only, always 1 */}
      <TableCell>
        <div className="flex items-center">
          <Input
            value={1}
            readOnly
            disabled
            className="w-20 bg-muted"
            type="number"
          />
        </div>
      </TableCell>

      {/* Price Field */}
      <TableCell>
        <FormField
          control={control}
          name={`facturau.${index}.FUVrUnitario`}
          render={({ field: formField }) => (
            <FormItem>
              <FormControl>
                <div className="relative">
                  <Input
                    type="number"
                    min="0"
                    placeholder="0.00"
                    {...formField}
                    disabled={isUpdatingItem}
                  />
                  {isUpdatingItem && (
                    <Loader2 className="absolute right-2 top-2 h-4 w-4 animate-spin" />
                  )}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </TableCell>

      {/* Actions */}
      <TableCell>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleDelete}
          disabled={isAddingItem || isUpdatingItem}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </TableCell>
    </TableRow>
  );
}
