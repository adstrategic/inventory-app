"use client";

import { useCallback, useState } from "react";
import { FieldArrayWithId, useFormContext, useWatch } from "react-hook-form";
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
import { ProductoSelectorGroup999 } from "./ProductoSelectorGroup999";
import { Factura } from "../../types/server-types";
import { useDebouncedFieldUpdate } from "../hooks/useDebouncedFieldUpdate";
import { ItemsFormData } from "../hooks/useSaldosFacturasItemsForm";
import { ProductoSelector } from "@/components/shared/selectors";

interface SaldosFacturaItemRowProps {
  index: number;
  field: FieldArrayWithId<ItemsFormData, "items", "id">;
  facturaId: number | null;
  dbItem?: Factura["facturau"][0]; // Item de DB si existe
  submitHandler: (mode: "add" | "update", itemId?: number) => Promise<void>;
  onDelete: (itemId?: number) => Promise<void>;
}

/**
 * Componente simplificado para item de factura manual
 * Solo permite 1 item del grupo 999, cantidad siempre es 1 (read-only)
 * Usa el formulario de items independiente (ItemsFormData)
 */
export function SaldosFacturaItemRow({
  index,
  field,
  facturaId,
  dbItem,
  submitHandler,
  onDelete,
}: SaldosFacturaItemRowProps) {
  const form = useFormContext<ItemsFormData>(); // ✅ Formulario de items, no del header
  const itemExistsInDb = !!dbItem?.FUId;

  // Track if item is being added/updated
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Watch valores del formulario
  const productoId = useWatch({
    control: form.control,
    name: `items.${index}.FUInvcaruniId`,
  });
  const precioUnitario = useWatch({
    control: form.control,
    name: `items.${index}.FUVrUnitario`,
  });

  // Handle product selection
  const handleProductSelect = useCallback(
    async (producto: any) => {
      if (!producto || !producto.CKId) return;

      // Auto-fill price (use public price for manual invoices)
      const precio = Number(producto.CKPrecioPublico);

      // Actualizar formulario
      form.setValue(`items.${index}.FUInvcaruniId`, producto.CKId);
      form.setValue(`items.${index}.FUVrUnitario`, precio, {
        shouldValidate: true,
      });

      // Si no existe en DB, guardarlo
      if (!itemExistsInDb) {
        setIsSubmitting(true);
        try {
          await submitHandler("add");
        } finally {
          setIsSubmitting(false);
        }
      }
    },
    [facturaId, index, form, itemExistsInDb, submitHandler]
  );

  // Handle price update (debounced para items en DB)
  const handleDebouncedUpdate = useCallback(
    async (fieldName: "FUVrUnitario", value: any) => {
      if (itemExistsInDb && dbItem?.FUId) {
        setIsSubmitting(true);
        try {
          await submitHandler("update", dbItem.FUId);
        } finally {
          setIsSubmitting(false);
        }
      }
    },
    [itemExistsInDb, dbItem, submitHandler]
  );

  useDebouncedFieldUpdate<ItemsFormData>({
    control: form.control,
    index,
    fieldName: "FUVrUnitario",
    serverValue: dbItem?.FUVrUnitario,
    itemExistsInDb,
    onUpdate: handleDebouncedUpdate,
    delayMs: 600,
    fieldPath: `items.${index}.FUVrUnitario`,
  });

  // Handle item deletion
  const handleDelete = useCallback(async () => {
    await onDelete(dbItem?.FUId);
  }, [dbItem, onDelete]);

  return (
    <TableRow key={field.id}>
      {/* Product Field */}
      <TableCell>
        {itemExistsInDb ? (
          <div className="flex items-center gap-2">
            {dbItem.invcaruni?.CKDescripcion || "Unknown Product"}
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          </div>
        ) : (
          <FormField
            control={form.control}
            name={`items.${index}.FUInvcaruniId`}
            render={({ field: formField }) => (
              <ProductoSelector
                field={formField}
                initialProduct={null}
                onProductSelect={handleProductSelect}
                grupoNro={999}
                label="Product (Group 999) *"
                placeholder="Select product from group 999..."
                searchPlaceholder="Search product from group 999..."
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
          control={form.control}
          name={`items.${index}.FUVrUnitario`}
          render={({ field: formField }) => (
            <FormItem>
              <FormControl>
                <div className="relative">
                  <Input
                    type="number"
                    min="0"
                    placeholder="0.00"
                    {...formField}
                    disabled={isSubmitting}
                  />
                  {isSubmitting && (
                    <Loader2 className="absolute right-2 top-2 h-4 w-4 animate-spin" />
                  )}
                </div>
              </FormControl>
              <FormMessage /> {/* ✅ Muestra errores del campo específico */}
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
          disabled={isSubmitting}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </TableCell>
    </TableRow>
  );
}
