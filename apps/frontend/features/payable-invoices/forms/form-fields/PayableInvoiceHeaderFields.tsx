"use client";

import { useMemo } from "react";
import { Control } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { SingleDatePicker } from "@/components/forms";
import { usePeriodo } from "@/lib/context/periodo-context";
import type { RegisterPayableInvoiceFormData } from "../../schemas/payable-invoice-schema";

interface PayableInvoiceHeaderFieldsProps {
  control: Control<RegisterPayableInvoiceFormData>;
}

export function PayableInvoiceHeaderFields({
  control,
}: PayableInvoiceHeaderFieldsProps) {
  // Período activo — the invoice date must fall inside the open period, since
  // registering re-costs inventory movements of that period.
  const { mes: periodoMes, ano: periodoAno } = usePeriodo();
  const periodoBounds = useMemo(() => {
    const year = 2000 + periodoAno;
    const monthIdx = periodoMes - 1; // 0-based
    return {
      fromDate: new Date(year, monthIdx, 1),
      toDate: new Date(year, periodoMes, 0), // last day of month
      defaultMonth: new Date(year, monthIdx, 1),
    };
  }, [periodoMes, periodoAno]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Supplier invoice number — identifies the document, so it is required */}
      <FormField
        control={control}
        name="PIGNroFactura"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Supplier invoice # *</FormLabel>
            <FormControl>
              <Input
                {...field}
                value={field.value ?? ""}
                placeholder="From the supplier's invoice"
                maxLength={50}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Invoice date */}
      <FormField
        control={control}
        name="PIGFechaCreado"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Invoice date *</FormLabel>
            <FormControl>
              <SingleDatePicker
                value={field.value}
                onChange={field.onChange}
                fromDate={periodoBounds.fromDate}
                toDate={periodoBounds.toDate}
                defaultMonth={periodoBounds.defaultMonth}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Due date — may fall in a later period, so it is not bounded */}
      <FormField
        control={control}
        name="PIGFechaVencimiento"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Due date</FormLabel>
            <FormControl>
              {/* Optional: the clear button is the way to empty it, so a click
                  on the selected day re-selects instead of silently clearing. */}
              <SingleDatePicker
                value={field.value ?? undefined}
                onChange={field.onChange}
                onClear={() => field.onChange(null)}
                clearLabel="Clear due date"
                placeholder="Optional"
                defaultMonth={periodoBounds.defaultMonth}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
