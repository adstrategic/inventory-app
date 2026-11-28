"use client";

import { Control, useFormContext } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { usePeriodo } from "@/lib/context/periodo-context";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { enUS } from "date-fns/locale";
import { SingleDatePicker } from "@/components/forms";
import type { DispatchOrderFormData } from "../../schemas/dispatch-order-schema";
import { PhoneHelp } from "@/components/phone-input/phone-help";
import { PhoneInputField } from "@/components/phone-input/phone-input";
import { ClienteSelector } from "@/components/shared/selectors/cliente-selector";
import { VendedorSelector } from "@/components/shared/selectors/vendedor-selector";
import { CiudadSelector } from "@/components/shared/selectors/ciudad-selector";
import type { DispatchOrder } from "../../types/server-types";
import type { Cliente } from "@/features/clients";
import { useDispatchClienteAutofill } from "../../hooks/useDispatchClienteAutofill";
import { useFirstAlmacen } from "../../hooks/useFirstAlmacen";

interface DispatchOrderHeaderFieldsProps {
  control: Control<DispatchOrderFormData>;
  dispatchOrder?: DispatchOrder;
}

export function DispatchOrderHeaderFields({
  control,
  dispatchOrder,
}: DispatchOrderHeaderFieldsProps) {
  const { setValue, getValues } = useFormContext<DispatchOrderFormData>();

  // Default pickup from the first warehouse (create mode only, if still empty)
  const { almacen } = useFirstAlmacen();
  useEffect(() => {
    if (dispatchOrder || !almacen?.ALDireccion) return;
    if (!getValues("DOGPickup")) {
      setValue("DOGPickup", almacen.ALDireccion.slice(0, 200));
    }
  }, [dispatchOrder, almacen, getValues, setValue]);

  // Período activo — used to bound the date picker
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

  // Hook para manejar el autocompletado cuando se selecciona un cliente
  const { handleClienteSelect, displayVendedor, displayCiudad } =
    useDispatchClienteAutofill({ dispatchOrder, setValue });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Delivery Address */}
        <FormField
          control={control}
          name="DOGPurchaseOrder"
          render={({ field }) => (
            <FormItem className="col-span-2">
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
          name="DOGClienteId"
          render={({ field }) => (
            <ClienteSelector
              field={field}
              initialClient={dispatchOrder?.cltemae || null}
              onClienteSelect={handleClienteSelect}
            />
          )}
        />

        {/* Vendor (Optional) */}
        <FormField
          control={control}
          name="DOGVendedorId"
          render={({ field }) => (
            <VendedorSelector field={field} initialVendor={displayVendedor} />
          )}
        />

        {/* Issue Date */}
        <FormField
          control={control}
          name="DOGFechaCreado"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Created Date</FormLabel>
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

        {/* Pick-up Address */}
        <FormField
          control={control}
          name="DOGPickup"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pick-up Address</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  placeholder="Pick-up address..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Delivery Address */}
        <FormField
          control={control}
          name="DOGDireccionEntrega"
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
          name="DOGCiudadId"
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
          name="DOGTelefono1"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Primary Phone *</FormLabel>
              <FormControl>
                <PhoneInputField
                  value={field.value || ""}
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
          name="DOGTelefono2"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Secondary Phone</FormLabel>
              <FormControl>
                <PhoneInputField
                  value={field.value || ""}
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
          name="DOGCorreo1"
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
          name="DOGCorreo2"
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
    </div>
  );
}
