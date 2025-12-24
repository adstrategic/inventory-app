"use client";

import { FormProvider } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Factura } from "../../types/server-types";
import { SaldosFacturaItemRow } from "./SaldosFacturasItemRow";
import { useSaldosFacturasItemsForm } from "../hooks/useSaldosFacturasItemsForm";

interface SaldosFacturasItemSectionProps {
  facturaId: number | null;
  dbItems?: Factura["facturau"]; // Items guardados en DB (de React Query)
  enabled?: boolean; // Solo habilitar cuando header esté creado
}

/**
 * Componente responsable de renderizar la sección de items de factura.
 * Usa un formulario independiente (react-hook-form) para gestionar items.
 * Para facturas manuales: solo permite 1 item del grupo 999
 */
export function SaldosFacturasItemSection({
  facturaId,
  dbItems,
  enabled = true,
}: SaldosFacturasItemSectionProps) {
  // Hook del formulario de items (INDEPENDIENTE del formulario del header)
  const itemsForm = useSaldosFacturasItemsForm({
    facturaId,
    dbItems,
    enabled,
  });

  // Para facturas manuales, solo permitimos máximo 1 item
  const canAddMore =
    itemsForm.fields.length === 0 && (!dbItems || dbItems.length === 0);

  return (
    <FormProvider {...itemsForm.form}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Invoice Item</CardTitle>
            {canAddMore && enabled && (
              <button
                type="button"
                onClick={() =>
                  itemsForm.append({
                    FUInvcaruniId: 0,
                    FUVrUnitario: 0,
                  })
                }
                className="text-sm text-primary hover:underline"
              >
                + Add Item
              </button>
            )}
          </div>
          {!canAddMore && (
            <p className="text-sm text-muted-foreground">
              Manual invoices can only have 1 item from group 999
            </p>
          )}
        </CardHeader>
        <CardContent>
          {itemsForm.fields.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <p>
                No items added yet. Click "Add Item" to add a product from group
                999.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product (Group 999)</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Balance Price</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {itemsForm.fields.map((field, index) => (
                  <SaldosFacturaItemRow
                    key={field.id}
                    index={index}
                    field={field}
                    facturaId={facturaId}
                    dbItem={dbItems?.[index]} // Item de DB si existe
                    submitHandler={itemsForm.submitHandler}
                    onDelete={(itemId) => itemsForm.deleteItem(index, itemId)}
                  />
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </FormProvider>
  );
}
