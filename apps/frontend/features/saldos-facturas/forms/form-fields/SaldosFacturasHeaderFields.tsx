"use client";

import { Control, useFormContext, useWatch } from "react-hook-form";
import { useEffect } from "react";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn, formatearFecha } from "@/lib/utils";
import type { CreateSaldosFacturaHeaderData } from "../../schemas/saldos-factura-schema";
import { PhoneHelp } from "@/components/phone-input/phone-help";
import { PhoneInputField } from "@/components/phone-input/phone-input";
import { ClienteSelector } from "@/components/shared/selectors/cliente-selector";
import { VendedorSelector } from "@/components/shared/selectors/vendedor-selector";
import { CiudadSelector } from "@/components/shared/selectors/ciudad-selector";
import type { Factura } from "../../types/server-types";
import { NumericFormat } from "react-number-format";
import { numericFormatSelectAllIfZero } from "@/lib/numeric-format";
import { useSaldosClienteAutofill } from "../hooks/useSaldosClienteAutofill";
import { TipoPago } from "@/features/facturas/types/server-types";

interface SaldosFacturasHeaderFieldsProps {
  control: Control<CreateSaldosFacturaHeaderData>;
  factura?: Factura;
  FGPago: TipoPago;
}

export function SaldosFacturasHeaderFields({
  control,
  factura,
  FGPago,
}: SaldosFacturasHeaderFieldsProps) {
  const showPaymentConditions = FGPago === "CREDITO";
  const { setValue } = useFormContext<CreateSaldosFacturaHeaderData>();

  // Hook para manejar el autocompletado cuando se selecciona un cliente
  const { handleClienteSelect, displayVendedor, displayCiudad } =
    useSaldosClienteAutofill({ factura, setValue });

  // Watch FGFechaCreado to restrict FGFechaVencimiento selection
  const fechaCreado = useWatch({
    control,
    name: "FGFechaCreado",
  });

  // Watch FGFechaVencimiento to clear it if FGFechaCreado changes and makes it invalid
  const fechaVencimiento = useWatch({
    control,
    name: "FGFechaVencimiento",
  });

  // Clear FGFechaVencimiento if it becomes invalid when FGFechaCreado changes
  useEffect(() => {
    if (fechaCreado && fechaVencimiento && fechaVencimiento < fechaCreado) {
      setValue("FGFechaVencimiento", undefined as any, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }, [fechaCreado, fechaVencimiento, setValue]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Factura NRO */}
        <FormField
          control={control}
          name="FGNro"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Invoice Number *</FormLabel>
              <FormControl>
                <NumericFormat
                  value={field.value}
                  onValueChange={(values) => {
                    field.onChange(values.floatValue);
                  }}
                  placeholder="Invoice number..."
                  decimalScale={0}
                  customInput={Input}
                  {...numericFormatSelectAllIfZero(field.value)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Purchase Order */}
        <FormField
          control={control}
          name="FGPurchaseOrder"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Purchase Order (Optional)</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  placeholder="Purchase order..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Customer */}
        <FormField
          control={control}
          name="FGClienteId"
          render={({ field }) => (
            <ClienteSelector
              field={field}
              initialClient={factura?.cltemae || null}
              onClienteSelect={handleClienteSelect}
            />
          )}
        />

        {/* Vendor */}
        <FormField
          control={control}
          name="FGVendedorId"
          render={({ field }) => (
            <VendedorSelector field={field} initialVendor={displayVendedor} />
          )}
        />

        {/* Payment Type */}
        <FormField
          control={control}
          name="FGPago"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Payment Type *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment type..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="CONTADO">Cash</SelectItem>
                  <SelectItem value="CANJE">Exchange</SelectItem>
                  <SelectItem value="CREDITO">Credit</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Total Amount */}
        <FormField
          control={control}
          name="FGValorTotal"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Total Amount *</FormLabel>
              <FormControl>
                <NumericFormat
                  value={field.value}
                  onValueChange={(values) => {
                    field.onChange(values.floatValue);
                  }}
                  placeholder="0,00"
                  thousandSeparator="."
                  decimalSeparator=","
                  decimalScale={2}
                  prefix="$"
                  customInput={Input}
                  {...numericFormatSelectAllIfZero(field.value)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Issue Date */}
        <FormField
          control={control}
          name="FGFechaCreado"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Issue Date *</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground",
                      )}
                      type="button"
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
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Due Date */}
        <FormField
          control={control}
          name="FGFechaVencimiento"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Due Date *</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground",
                      )}
                      type="button"
                      disabled={!fechaCreado}
                    >
                      {field.value ? (
                        formatearFecha(field.value)
                      ) : (
                        <span>
                          {fechaCreado
                            ? "Select date"
                            : "Select issue date first"}
                        </span>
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
                    disabled={(date) => {
                      // Disable dates before or equal to FGFechaCreado
                      if (!fechaCreado) return true;
                      // Set time to start of day for comparison
                      const fechaCreadoStart = new Date(fechaCreado);
                      fechaCreadoStart.setHours(0, 0, 0, 0);
                      const dateStart = new Date(date);
                      dateStart.setHours(0, 0, 0, 0);
                      return dateStart < fechaCreadoStart;
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Delivery Address */}
        <FormField
          control={control}
          name="FGDireccionEntrega"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Delivery Address</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Delivery address..." />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Delivery City */}
        <FormField
          control={control}
          name="FGCiudadId"
          render={({ field, fieldState }) => (
            <CiudadSelector
              field={field}
              fieldState={fieldState}
              initialCiudad={displayCiudad}
            />
          )}
        />

        {/* Teléfono 1 */}
        <FormField
          control={control}
          name="FGTelefono1"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Primary Phone *</FormLabel>
              <FormControl>
                <PhoneInputField
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  placeholder="Enter primary phone..."
                />
              </FormControl>
              <FormMessage />
              <PhoneHelp />
            </FormItem>
          )}
        />

        {/* Teléfono 2 */}
        <FormField
          control={control}
          name="FGTelefono2"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Secondary Phone</FormLabel>
              <FormControl>
                <PhoneInputField
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  placeholder="Enter secondary phone..."
                />
              </FormControl>
              <FormMessage />
              <PhoneHelp />
            </FormItem>
          )}
        />

        {/* Correo 1 */}
        <FormField
          control={control}
          name="FGCorreo1"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Primary Email *</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="Enter primary email..."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Correo 2 */}
        <FormField
          control={control}
          name="FGCorreo2"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Secondary Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="Enter secondary email..."
                  {...field}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {/* Payment Conditions (only for credit) */}
      {showPaymentConditions && (
        <div className="space-y-4 pt-4 border-t">
          <h3 className="text-sm font-medium">Payment Conditions *</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={control}
              name="FGCondicion1"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Condition 1</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Payment condition..."
                      rows={2}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name="FGCondicion2"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Condition 2</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Payment condition..."
                      rows={2}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name="FGCondicion3"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Condition 3</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Payment condition..."
                      rows={2}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
      )}
    </div>
  );
}
