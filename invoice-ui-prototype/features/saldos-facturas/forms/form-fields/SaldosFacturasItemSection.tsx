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
  FGValorTotal?: number; // Total amount from header form for validation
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
  FGValorTotal,
}: SaldosFacturasItemSectionProps) {
  // Hook del formulario de items (INDEPENDIENTE del formulario del header)
  const itemsForm = useSaldosFacturasItemsForm({
    facturaId,
    dbItems,
    enabled,
    FGValorTotal,
  });

  return (
    <FormProvider {...itemsForm.form}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Invoice Item</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product (Group 999)</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Balance </TableHead>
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
                  FGValorTotal={FGValorTotal}
                />
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </FormProvider>
  );
}
