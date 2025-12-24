"use client";

import { useState, useEffect } from "react";
import { useForm, UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useTiposMovimiento, useAlmacenes } from "../hooks/useMovements";
import { useCostoPromedio } from "../hooks/useCostoPromedio";
import { useLotesDisponibles } from "../hooks/useLotesDisponibles";
import {
  LoteSelector,
  type LoteSeleccionado,
} from "../components/LoteSelector";
import { CiudadSelector } from "@/components/shared/selectors/ciudad-selector";
import { ProductoSelector } from "@/components/shared/selectors/producto-selector";
import { ClienteSelector } from "@/components/shared/selectors/cliente-selector";
import { ProveedorSelector } from "@/components/shared/selectors/proveedor-selector";
import {
  movementFormSchema,
  type MovementFormData,
} from "../schemas/movement-form-schema";

interface MovementFormProps {
  form: UseFormReturn<MovementFormData>;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export function MovementForm({
  form,
  onSubmit,
  onCancel,
  isLoading = false,
}: MovementFormProps) {
  const [lotesSeleccionados, setLotesSeleccionados] = useState<
    LoteSeleccionado[]
  >([]);

  // Hooks para obtener datos
  const { data: tiposMovimiento } = useTiposMovimiento();
  const { data: almacenes } = useAlmacenes();

  // Observar campos del formulario
  const tipoMovimientoId = form.watch("MVTipoMovimientoId");
  const productoId = form.watch("invcaruniId");
  const almacenId = form.watch("almacenId");
  const modoSalida = form.watch("modoSalida");
  const esCostoTemporalCero = form.watch("MVEsCostoTemporalCero");

  const tipoMovimientoSeleccionado = tiposMovimiento?.find(
    (tipo) => tipo.TId === tipoMovimientoId
  );

  // Lógica condicional para campos de proveedor/cliente
  const mostrarProveedor = tipoMovimientoSeleccionado?.TProv === true;
  const mostrarCliente = tipoMovimientoSeleccionado?.TTipo === 2;

  // Determinar si es una salida
  const esSalida = tipoMovimientoSeleccionado?.TTipo === 2;

  // Hook para obtener costo promedio (para salidas)
  const { costoPromedio, isLoading: loadingCosto } = useCostoPromedio({
    productoId,
    almacenId,
  });

  // Observar ciudadId del formulario para el hook de lotes
  const ciudadId = form.watch("ciudadId");

  // Hook para obtener lotes disponibles (solo para salidas manuales)
  const { data: lotesDisponibles = [], isLoading: loadingLotes } =
    useLotesDisponibles({
      productoId,
      almacenId,
      ciudadId,
      enabled: esSalida && modoSalida === "manual",
    });

  // Efecto para actualizar costo automáticamente en salidas
  useEffect(() => {
    if (esSalida && costoPromedio > 0 && productoId && almacenId) {
      form.setValue("MVCostoPrecio", costoPromedio);
    }
  }, [esSalida, costoPromedio, productoId, almacenId, form]);

  // Efecto para controlar el costo cuando se activa/desactiva costo temporal cero
  useEffect(() => {
    if (esCostoTemporalCero) {
      form.setValue("MVCostoPrecio", 0);
    }
  }, [esCostoTemporalCero, form]);

  // Efecto para limpiar lotes seleccionados cuando cambia el modo, producto o almacén
  useEffect(() => {
    if (modoSalida === "manual") {
      setLotesSeleccionados([]);
    }
  }, [modoSalida, productoId, almacenId]);

  // Efecto para sincronizar lotes seleccionados con el formulario
  useEffect(() => {
    if (modoSalida === "manual" && lotesSeleccionados.length > 0) {
      form.setValue(
        "lotesManual",
        lotesSeleccionados.map((l) => ({ lote: l.lote, cantidad: l.cantidad }))
      );
    }
  }, [lotesSeleccionados, modoSalida, form]);

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Tipo de Movimiento */}
          <FormField
            control={form.control}
            name="MVTipoMovimientoId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Movement Type *</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(parseInt(value))}
                  value={
                    field.value && field.value > 0
                      ? field.value.toString()
                      : undefined
                  }
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {tiposMovimiento?.map((tipo) => (
                      <SelectItem key={tipo.TId} value={tipo.TId.toString()}>
                        {tipo.TTipo === 1 ? "📈" : "📉"} {tipo.TAbreviatura}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Producto */}
          <FormField
            control={form.control}
            name="invcaruniId"
            render={({ field }) => (
              <ProductoSelector field={field} initialProduct={null} />
            )}
          />

          {/* Almacén */}
          <FormField
            control={form.control}
            name="almacenId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Warehouse *</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(parseInt(value))}
                  value={
                    field.value && field.value > 0
                      ? field.value.toString()
                      : undefined
                  }
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select warehouse..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {almacenes?.map((almacen) => (
                      <SelectItem
                        key={almacen.ALId}
                        value={almacen.ALId.toString()}
                      >
                        {almacen.ALNombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Ciudad */}
          <FormField
            control={form.control}
            name="ciudadId"
            render={({ field }) => (
              <CiudadSelector field={field} initialCiudad={null} />
            )}
          />

          {/* Modo de salida - Solo para salidas */}
          {esSalida && (
            <FormField
              control={form.control}
              name="modoSalida"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Exit Mode *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || "automatico"}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select mode..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="automatico">
                        🤖 Automatic (FIFO)
                      </SelectItem>
                      <SelectItem value="manual">
                        ✋ Manual (Select lots)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Lote - Solo para entradas */}
          {!esSalida && (
            <FormField
              control={form.control}
              name="MVLote"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lot *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      placeholder="Lot number..."
                      value={field.value ?? ""}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Fecha */}
          <FormField
            control={form.control}
            name="MVFecha"
            render={({ field }) => {
              const hoy = new Date();
              const mesActual = format(hoy, "MMMM yyyy", { locale: es });
              const diasDelMes = Array.from(
                { length: hoy.getDate() },
                (_, i) => i + 1
              );

              return (
                <FormItem>
                  <FormLabel>Date *</FormLabel>
                  <div className="space-y-2">
                    <div className="text-sm text-gray-600 font-medium">
                      {mesActual}
                    </div>
                    <Select
                      onValueChange={(value) => {
                        const dia = parseInt(value);
                        const fechaSeleccionada = new Date(
                          hoy.getFullYear(),
                          hoy.getMonth(),
                          dia
                        );

                        field.onChange(fechaSeleccionada);
                      }}
                      value={
                        field.value &&
                        field.value.getMonth() === hoy.getMonth() &&
                        field.value.getFullYear() === hoy.getFullYear()
                          ? field.value.getDate().toString()
                          : ""
                      }
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select day" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {diasDelMes.map((dia) => (
                          <SelectItem key={dia} value={dia.toString()}>
                            {dia}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <FormMessage />
                </FormItem>
              );
            }}
          />

          {/* Cantidad - Solo si NO es salida manual */}
          {!(esSalida && modoSalida === "manual") && (
            <FormField
              control={form.control}
              name="MVCantidad"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantity *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      min={0.01}
                      value={field.value ?? ""}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Costo/Precio */}
          <FormField
            control={form.control}
            name="MVCostoPrecio"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  {tipoMovimientoSeleccionado?.TTipo === 1 ? "Cost" : "Price"} *
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                      $
                    </span>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder={
                        esSalida ? "Calculated automatically" : "0.00"
                      }
                      value={esSalida ? costoPromedio : field.value || ""}
                      readOnly={esSalida || esCostoTemporalCero}
                      disabled={
                        (esSalida && loadingCosto) || esCostoTemporalCero
                      }
                      onChange={(e) => {
                        if (!esSalida && !esCostoTemporalCero) {
                          field.onChange(parseFloat(e.target.value) || 0);
                        }
                      }}
                      className={cn(
                        "pl-7",
                        (esSalida || esCostoTemporalCero) &&
                          "bg-gray-50 cursor-not-allowed"
                      )}
                    />
                  </div>
                </FormControl>
                {esSalida && (
                  <p className="text-xs text-gray-500 mt-1">
                    Average inventory cost
                  </p>
                )}
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Checkbox Entrada sin costo (temporal) - Solo para entradas */}
          {!esSalida && (
            <FormField
              control={form.control}
              name="MVEsCostoTemporalCero"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-sm font-normal cursor-pointer">
                      Entry without cost (temporary)
                    </FormLabel>
                    <p className="text-xs text-gray-500">
                      Check if you don't have the supplier's invoice yet
                    </p>
                  </div>
                </FormItem>
              )}
            />
          )}

          {/* Costo de Venta - Solo para salidas */}
          {esSalida && (
            <FormField
              control={form.control}
              name="MVCostoSalida"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sale Cost</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                        $
                      </span>
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        type="number"
                        step="0.1"
                        placeholder="0.00"
                        onChange={field.onChange}
                        className="pl-7"
                      />
                    </div>
                  </FormControl>
                  <p className="text-xs text-gray-500 mt-1">
                    Specific sale cost (optional)
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Número de Documento */}
          <FormField
            control={form.control}
            name="MVNroDocumento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Doc. No. *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value ?? ""}
                    type="number"
                    placeholder="Document number..."
                    onChange={field.onChange}
                    // Make this input for only integer positive numbers
                    min={1}
                    step={1}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Purchase Order */}
          <FormField
            control={form.control}
            name="MVPedido"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Purchase Order</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value ?? ""}
                    type="number"
                    placeholder="Purchase Order number..."
                    onChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Proveedor - Cuando TProv es true */}
          {mostrarProveedor && (
            <FormField
              control={form.control}
              name="MVProveedorId"
              render={({ field }) => (
                <ProveedorSelector field={field} initialSupplier={null} />
              )}
            />
          )}

          {/* Cliente - Solo para salidas */}
          {mostrarCliente && (
            <FormField
              control={form.control}
              name="MVClienteId"
              render={({ field }) => (
                <ClienteSelector field={field} initialClient={null} />
              )}
            />
          )}

          {/* Descuento */}
          <FormField
            control={form.control}
            name="MVDescuento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Discount</FormLabel>
                <FormControl>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                      %
                    </span>
                    <Input
                      {...field}
                      className="pl-8"
                      type="number"
                      step="0.1"
                      placeholder="0.00"
                      value={field.value ?? ""}
                      onChange={field.onChange}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Impuesto */}
          <FormField
            control={form.control}
            name="MVImpuesto"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tax</FormLabel>
                <FormControl>
                  <div className="relative">
                    {" "}
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                      %
                    </span>
                    <Input
                      {...field}
                      className="pl-8"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={field.value ?? ""}
                      onChange={field.onChange}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Selector de lotes manual - Solo para salidas manuales */}
        {esSalida && modoSalida === "manual" && (
          <div className="border-t pt-4">
            <FormField
              control={form.control}
              name="lotesManual"
              render={() => (
                <FormItem>
                  <FormLabel>Manual Lot Selection *</FormLabel>
                  <FormControl>
                    <LoteSelector
                      lotesDisponibles={lotesDisponibles}
                      lotesSeleccionados={lotesSeleccionados}
                      isLoading={loadingLotes}
                      onChange={setLotesSeleccionados}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {/* Botones */}
        <div className="flex justify-end gap-2 pt-4">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Movement
          </Button>
        </div>
      </form>
    </Form>
  );
}
