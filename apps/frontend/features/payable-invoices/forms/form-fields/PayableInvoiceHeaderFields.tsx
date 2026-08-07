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
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn, formatearFecha } from "@/lib/utils";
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
            <Popover>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button
                    variant="outline"
                    type="button"
                    className={cn(
                      "w-full pl-3 text-left font-normal",
                      !field.value && "text-muted-foreground",
                    )}
                  >
                    {field.value ? (
                      formatearFecha(field.value)
                    ) : (
                      <span>Select date</span>
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value}
                  onSelect={field.onChange}
                  fromDate={periodoBounds.fromDate}
                  toDate={periodoBounds.toDate}
                  defaultMonth={periodoBounds.defaultMonth}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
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
            <Popover>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button
                    variant="outline"
                    type="button"
                    className={cn(
                      "w-full pl-3 text-left font-normal",
                      !field.value && "text-muted-foreground",
                    )}
                  >
                    {field.value ? (
                      formatearFecha(field.value)
                    ) : (
                      <span>Optional</span>
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value ?? undefined}
                  onSelect={(date) => field.onChange(date ?? null)}
                  defaultMonth={periodoBounds.defaultMonth}
                  initialFocus
                />
                {field.value && (
                  <div className="p-2 border-t">
                    <Button
                      variant="ghost"
                      size="sm"
                      type="button"
                      className="w-full"
                      onClick={() => field.onChange(null)}
                    >
                      Clear due date
                    </Button>
                  </div>
                )}
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
