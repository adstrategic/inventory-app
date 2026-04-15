"use client";

import { useEffect, useMemo, useRef } from "react";
import { UseFormReturn, useFieldArray } from "react-hook-form";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Plus } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useAlmacenes } from "../hooks/useMovements";
import type { TipoMovimiento } from "@/features/movement-types";
import { CiudadSelector } from "@/components/shared/selectors/ciudad-selector";
import { ProductoSelector } from "@/components/shared/selectors/producto-selector";
import { ClienteSelector } from "@/components/shared/selectors/cliente-selector";
import { ProveedorSelector } from "@/components/shared/selectors/proveedor-selector";
import {
  type MovementFormData,
  type LineaFormData,
} from "../schemas/movement-form-schema";
import { NumericFormat } from "react-number-format";
import type { Ciudad } from "@/lib/api/geography";
import type { Almacen } from "../types/server-types";

function ciudadFromAlmacenApi(c: NonNullable<Almacen["ciudad"]>): Ciudad {
  return {
    id: c.id,
    nombre: c.nombre,
    estadoId: c.estadoId,
    organizacionId: "",
    createdAt: "",
    updatedAt: "",
    fromOrganization: false,
    estado: {
      id: c.estado.id,
      nombre: c.estado.nombre,
      label: c.estado.nombre,
      pais: {
        id: c.estado.pais.id,
        nombre: c.estado.pais.nombre,
        codigo: c.estado.pais.codigo,
        organizacionId: "",
        createdAt: "",
        updatedAt: "",
      },
    },
  };
}
import { MovementLineRow } from "./MovementLineRow";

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
  // Hooks para obtener datos
  const { data: almacenes } = useAlmacenes();

  // Observar campos del formulario
  const tipoMovimientoId = form.watch("MVTipoMovimientoId");
  const almacenId = form.watch("almacenId");
  const modoSalida = form.watch("modoSalida");
  const esCostoTemporalCero = form.watch("MVEsCostoTemporalCero");
  const nroDocumento = form.watch("MVNroDocumento");
  const ciudadId = form.watch("ciudadId");

  const tipoMovimientoSeleccionado = tiposMovimiento?.find(
    (tipo) => tipo.TId === tipoMovimientoId,
  );

  const ciudadDefaultDesdeAlmacen = useMemo((): Ciudad | null => {
    if (!almacenId || almacenId <= 0 || !almacenes?.length) return null;
    const almacen = almacenes.find((a) => a.ALId === almacenId);
    if (!almacen?.ciudad) return null;
    return ciudadFromAlmacenApi(almacen.ciudad);
  }, [almacenes, almacenId]);

  const prevAlmacenIdRef = useRef<number | undefined>(undefined);

  // Default city when warehouse changes, or when almacenes arrive after a preset warehouse.
  // Do not run on almacenes refetch alone (would overwrite a user-picked city).
  useEffect(() => {
    if (!almacenes?.length) return;

    const prev = prevAlmacenIdRef.current;
    const almacenChanged = prev !== almacenId;
    prevAlmacenIdRef.current = almacenId;

    if (!almacenId || almacenId <= 0) return;
    if (!almacenChanged) return;

    const almacen = almacenes.find((a) => a.ALId === almacenId);
    if (!almacen?.ciudad) return;

    form.setValue("ciudadId", almacen.ciudad.id, {
      shouldValidate: true,
      shouldDirty: false,
    });
  }, [almacenId, almacenes, form]);

  const canShowLines =
    !!tipoMovimientoId &&
    tipoMovimientoId > 0 &&
    !!almacenId &&
    almacenId > 0 &&
    !!ciudadId &&
    ciudadId > 0;

  // Field array for lines (unified for entry and exit)
  const {
    fields: lineasFields,
    append: appendLinea,
    remove: removeLinea,
  } = useFieldArray({
    control: form.control,
    name: "lineas",
  });

  // Ensure at least one line when form loads or movement type changes
  useEffect(() => {
    const lineas = form.getValues("lineas");
    if (!lineas || lineas.length === 0) {
      form.setValue("lineas", [
        {
          invcaruniId: 0,
          MVCantidad: 0,
          MVCostoPrecio: 0,
          MVLote: undefined,
          MVLoteNroDocumento: undefined,
        } as LineaFormData,
      ]);
    }
  }, [tipoMovimientoId, form]);

  // Lógica condicional para campos de proveedor/cliente
  const mostrarProveedor = tipoMovimientoSeleccionado?.TProv === true;
  const mostrarCliente = tipoMovimientoSeleccionado?.TTipo === 2;

  // Determinar si es una salida
  const esSalida = tipoMovimientoSeleccionado?.TTipo === 2;

  const newLineaDefault: LineaFormData = {
    invcaruniId: 0,
    MVCantidad: 0,
    MVCostoPrecio: 0,
    MVLote: undefined,
    MVLoteNroDocumento: undefined,
  };

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Movement details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                          <SelectItem
                            key={tipo.TId}
                            value={tipo.TId.toString()}
                          >
                            {tipo.TTipo === 1 ? "📈" : "📉"} {tipo.TAbreviatura}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="almacenId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Warehouse *</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        const id = parseInt(value, 10);
                        field.onChange(id);
                        const almacen = almacenes?.find((a) => a.ALId === id);
                        if (almacen?.ciudad) {
                          form.setValue("ciudadId", almacen.ciudad.id, {
                            shouldValidate: true,
                          });
                        }
                      }}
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
              <FormField
                control={form.control}
                name="ciudadId"
                render={({ field }) => (
                  <CiudadSelector
                    key={almacenId ?? 0}
                    field={field}
                    initialCiudad={ciudadDefaultDesdeAlmacen}
                  />
                )}
              />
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
                        Check if you don&apos;t have the supplier&apos;s invoice
                        yet
                      </p>
                    </div>
                  </FormItem>
                )}
              />
              {esSalida && (
                <FormField
                  control={form.control}
                  name="modoSalida"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Exit mode *</FormLabel>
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
                            Automatic (FIFO)
                          </SelectItem>
                          <SelectItem value="manual">
                            Manual (select lots)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              {mostrarProveedor && (
                <FormField
                  control={form.control}
                  name="MVProveedorId"
                  render={({ field }) => (
                    <ProveedorSelector field={field} initialSupplier={null} />
                  )}
                />
              )}
              {mostrarCliente && (
                <FormField
                  control={form.control}
                  name="MVClienteId"
                  render={({ field }) => (
                    <ClienteSelector field={field} initialClient={null} />
                  )}
                />
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Items</CardTitle>
              {canShowLines && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => appendLinea(newLineaDefault)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add item
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {!canShowLines ? (
              <p className="text-muted-foreground text-sm py-6 text-center">
                Select movement type, warehouse, and city above to add items.
              </p>
            ) : (
              <FormField
                control={form.control}
                name="lineas"
                render={() => (
                  <FormItem>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Product</TableHead>
                          <TableHead>Quantity</TableHead>
                          <TableHead>
                            {esSalida ? "Sale price" : "Inventory cost"}
                          </TableHead>
                          {!esSalida && <TableHead>Lot</TableHead>}
                          {esSalida && modoSalida === "manual" && (
                            <TableHead colSpan={2}>Lots</TableHead>
                          )}
                          <TableHead className="w-12" />
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {lineasFields.map((field, index) => (
                          <MovementLineRow
                            key={field.id}
                            control={form.control}
                            setValue={form.setValue}
                            index={index}
                            almacenId={almacenId}
                            ciudadId={ciudadId}
                            nroDocumento={nroDocumento ?? ""}
                            esCostoTemporalCero={esCostoTemporalCero}
                            esSalida={esSalida}
                            modoSalida={modoSalida ?? "automatico"}
                            onRemove={() => removeLinea(index)}
                            isLoading={isLoading}
                          />
                        ))}
                      </TableBody>
                    </Table>
                  </FormItem>
                )}
              />
            )}
          </CardContent>
        </Card>

        {/* Buttons */}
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
