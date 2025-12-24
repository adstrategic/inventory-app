"use client";

import { Control, FieldArrayWithId, UseFormSetValue } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FacturaItemRow } from "./FacturaItemRow";
import type { CreateFacturaData } from "../../schemas/factura-schema";
import { Factura } from "../../types/server-types";

interface FacturaItemSectionProps {
  facturaId: number;
  fields: FieldArrayWithId<CreateFacturaData, "facturau", "id">[];
  control: Control<CreateFacturaData>;
  setValue: UseFormSetValue<CreateFacturaData>;
  details?: Factura["facturau"];
  onAppend: () => void;
  onRemove: (index: number) => void;
  itemsError?: { message?: string };
}

/**
 * Componente responsable de renderizar la sección de items de factura.
 * Responsabilidad única: Presentación UI de la sección de items
 * Para facturas manuales: solo permite 1 item del grupo 999
 */
export function FacturaItemSection({
  facturaId,
  fields,
  control,
  setValue,
  details,
  onAppend,
  onRemove,
  itemsError,
}: FacturaItemSectionProps) {
  // Para facturas manuales, solo permitimos máximo 1 item
  const canAddMore = fields.length === 0 && (!details || details.length === 0);

  console.log("itemsError", itemsError);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Invoice Item</CardTitle>
          {canAddMore && (
            <button
              type="button"
              onClick={onAppend}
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
        {fields.length === 0 ? (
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
              {fields.map((field, index) => (
                <FacturaItemRow
                  key={field.id}
                  facturaId={facturaId}
                  field={field}
                  index={index}
                  control={control}
                  setValue={setValue}
                  onRemove={onRemove}
                  details={details}
                />
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
