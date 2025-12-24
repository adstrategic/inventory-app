"use client";

import { Control, useFormContext } from "react-hook-form";
import { useState } from "react";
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
import { format } from "date-fns";
import { enUS } from "date-fns/locale";
import { cn, formatearFecha } from "@/lib/utils";
import type { CreateDispatchOrderData } from "../../schemas/dispatch-order-schema";
import { PhoneHelp } from "@/components/phone-input/phone-help";
import { PhoneInputField } from "@/components/phone-input/phone-input";
import { ClienteSelector } from "@/components/shared/selectors/cliente-selector";
import { VendedorSelector } from "@/components/shared/selectors/vendedor-selector";
import { CiudadSelector } from "@/components/shared/selectors/ciudad-selector";
import type { DispatchOrder } from "../../types/server-types";
import type { Cliente } from "@/features/clients";

interface DispatchOrderHeaderFieldsProps {
  control: Control<CreateDispatchOrderData>;
  dispatchOrder?: DispatchOrder;
  DOGPago: "CONTADO" | "CANJE" | "CREDITO";
}

export function DispatchOrderHeaderFields({
  control,
  dispatchOrder,
  DOGPago,
}: DispatchOrderHeaderFieldsProps) {
  const showPaymentConditions = DOGPago === "CREDITO";
  const { setValue } = useFormContext<CreateDispatchOrderData>();
  // Estado para guardar el cliente seleccionado (para obtener su ciudad)
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(
    dispatchOrder?.cltemae || null
  );

  // Función para autocompletar campos cuando se selecciona un cliente
  const handleClienteSelect = (cliente: Cliente) => {
    // Guardar el cliente seleccionado para poder acceder a su ciudad
    setSelectedCliente(cliente);
    // Autocompletar Delivery Address
    if (cliente.CDireccion) {
      setValue("DOGDireccionEntrega", cliente.CDireccion, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }

    // Autocompletar City
    if (cliente.CCiudadId) {
      setValue("DOGCiudadId", cliente.CCiudadId, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }

    // Autocompletar Primary Phone
    if (cliente.CTelefono1) {
      setValue("DOGTelefono1", cliente.CTelefono1, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }

    // Autocompletar Primary Email
    if (cliente.CCorreo1) {
      setValue("DOGCorreo1", cliente.CCorreo1, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            <VendedorSelector
              field={field}
              initialVendor={dispatchOrder?.vendedor || null}
            />
          )}
        />

        {/* Payment Type */}
        <FormField
          control={control}
          name="DOGPago"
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

        {/* Issue Date */}
        <FormField
          control={control}
          name="DOGFechaCreado"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Created Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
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
          render={({ field }) => (
            <CiudadSelector
              field={field}
              initialCiudad={
                selectedCliente?.ciudad || dispatchOrder?.ciudad || null
              }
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

      {/* Delivery Address */}
      <FormField
        control={control}
        name="DOGPurchaseOrder"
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

      {/* Payment Conditions (only for credit) */}
      {showPaymentConditions && (
        <div className="space-y-4 pt-4 border-t">
          <h3 className="text-sm font-medium">Payment Conditions *</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={control}
              name="DOGCondicion1"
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
              name="DOGCondicion2"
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
              name="DOGCondicion3"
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
