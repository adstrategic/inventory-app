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
import { useAlmacenes, useUltimoLote } from "../hooks/useMovements";
import type { TipoMovimiento } from "@/features/movement-types";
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
import { type MovementFormData } from "../schemas/movement-form-schema";
import { NumericFormat } from "react-number-format";

interface MovementFormProps {
  form: UseFormReturn<MovementFormData>;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
  tiposMovimiento?: TipoMovimiento[];
}

export function MovementForm({
  form,
  onSubmit,
  onCancel,
  isLoading = false,
  tiposMovimiento,
}: MovementFormProps) {
  const [lotesSeleccionados, setLotesSeleccionados] = useState<
    LoteSeleccionado[]
  >([]);

  // Hooks para obtener datos
  const { data: almacenes } = useAlmacenes();

  // Observar campos del formulario
  const tipoMovimientoId = form.watch("MVTipoMovimientoId");
  const productoId = form.watch("invcaruniId");
  const almacenId = form.watch("almacenId");
  const modoSalida = form.watch("modoSalida");
  const esCostoTemporalCero = form.watch("MVEsCostoTemporalCero");
  const nroDocumento = form.watch("MVNroDocumento");

  const tipoMovimientoSeleccionado = tiposMovimiento?.find(
    (tipo) => tipo.TId === tipoMovimientoId,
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

  // Hook para obtener último lote disponible (solo para entradas)
  const { data: ultimoLoteData, isLoading: loadingUltimoLote } = useUltimoLote({
    productoId,
    almacenId,
    nroDocumento:
      nroDocumento && nroDocumento.trim().length > 0 ? nroDocumento : undefined,
    enabled: !esSalida && !!productoId && !!almacenId,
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

  // Efecto para actualizar costo de inventario automáticamente en salidas
  useEffect(() => {
    if (esSalida && costoPromedio > 0 && productoId && almacenId) {
      form.setValue("MVCostoSalida", costoPromedio);
    }
  }, [esSalida, costoPromedio, productoId, almacenId, form]);

  // Efecto para controlar el costo de inventario cuando se activa/desactiva costo temporal cero (solo para entradas)
  useEffect(() => {
    if (!esSalida && esCostoTemporalCero) {
      form.setValue("MVCostoPrecio", 0);
    }
  }, [esSalida, esCostoTemporalCero, form]);

  // Efecto para establecer el lote por defecto cuando cambia el producto/almacén/documento
  useEffect(() => {
    if (
      !esSalida &&
      ultimoLoteData &&
      !loadingUltimoLote &&
      productoId &&
      almacenId
    ) {
      const nuevoLote = ultimoLoteData.ultimoLote + 1;
      form.setValue("MVLote", nuevoLote);
    }
  }, [
    ultimoLoteData,
    productoId,
    almacenId,
    esSalida,
    loadingUltimoLote,
    nroDocumento,
  ]);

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
        lotesSeleccionados.map((l) => ({
          lote: l.lote,
          nroDocumento: l.nroDocumento,
          cantidad: l.cantidad,
        })),
      );
    }
  }, [lotesSeleccionados, modoSalida, form]);

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    type="text"
                    placeholder="Document number..."
                    onChange={field.onChange}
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
              <ProductoSelector
                field={field}
                initialProduct={null}
                excludeParentsWithVariants={true}
              />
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
                  <FormLabel>
                    Lot *
                    {loadingUltimoLote && (
                      <span className="ml-2 text-xs text-muted-foreground">
                        Loading...
                      </span>
                    )}
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      placeholder={
                        ultimoLoteData
                          ? `Suggested: ${ultimoLoteData.ultimoLote + 1}`
                          : "Lot number..."
                      }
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
                (_, i) => i + 1,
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
                          dia,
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
                    <NumericFormat
                      value={field.value}
                      onValueChange={(values) => {
                        field.onChange(values.floatValue);
                      }}
                      placeholder="0,00"
                      disabled={isLoading}
                      thousandSeparator="."
                      decimalSeparator=","
                      decimalScale={2}
                      customInput={Input}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Costo de Inventario - Inventory Cost - Para entradas */}
          {!esSalida && (
            <FormField
              control={form.control}
              name="MVCostoPrecio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Inventory Cost *</FormLabel>
                  <FormControl>
                    <NumericFormat
                      value={field.value || ""}
                      onValueChange={(values) => {
                        if (!esCostoTemporalCero) {
                          field.onChange(values.floatValue);
                        }
                      }}
                      readOnly={esCostoTemporalCero}
                      disabled={esCostoTemporalCero || isLoading}
                      placeholder="0,00"
                      thousandSeparator="."
                      decimalSeparator=","
                      decimalScale={2}
                      prefix="$"
                      customInput={Input}
                    />
                  </FormControl>
                  <p className="text-xs text-gray-500 mt-1">
                    Cost of the product according to supplier invoice
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Costo de Inventario - Inventory Cost - Para salidas (auto-filled) */}
          {esSalida && (
            <FormField
              control={form.control}
              name="MVCostoSalida"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Inventory Cost *</FormLabel>
                  <FormControl>
                    <NumericFormat
                      value={costoPromedio}
                      onValueChange={(values) => {
                        // Read-only for exits
                      }}
                      readOnly={true}
                      disabled={loadingCosto || isLoading}
                      placeholder="0,00"
                      thousandSeparator="."
                      decimalSeparator=","
                      decimalScale={2}
                      prefix="$"
                      customInput={Input}
                    />
                  </FormControl>
                  <p className="text-xs text-gray-500 mt-1">
                    Average inventory cost (auto-filled)
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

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

          {/* Precio de Venta - Sale Price - Solo para salidas */}
          {esSalida && (
            <FormField
              control={form.control}
              name="MVCostoPrecio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sale Price *</FormLabel>
                  <FormControl>
                    <NumericFormat
                      value={field.value || ""}
                      onValueChange={(values) => {
                        field.onChange(values.floatValue);
                      }}
                      readOnly={false}
                      disabled={isLoading}
                      placeholder="0,00"
                      thousandSeparator="."
                      decimalSeparator=","
                      decimalScale={2}
                      prefix="$"
                      customInput={Input}
                    />
                  </FormControl>
                  <p className="text-xs text-gray-500 mt-1">
                    Unit sale price for this exit
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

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
                  <NumericFormat
                    value={field.value}
                    onValueChange={(values) => {
                      field.onChange(values.floatValue);
                    }}
                    placeholder="0,00"
                    thousandSeparator="."
                    decimalSeparator=","
                    decimalScale={2}
                    suffix="%"
                    max={100}
                    customInput={Input}
                    disabled={isLoading}
                  />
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
                  <NumericFormat
                    value={field.value}
                    onValueChange={(values) => {
                      field.onChange(values.floatValue);
                    }}
                    placeholder="0,00"
                    thousandSeparator="."
                    decimalSeparator=","
                    decimalScale={2}
                    suffix="%"
                    customInput={Input}
                    disabled={isLoading}
                    max={100}
                  />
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
