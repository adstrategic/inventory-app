"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
import { usePeriodo } from "@/lib/context/periodo-context";
import { useAlmacenes } from "../hooks/useMovements";
import type { TipoMovimiento } from "@/features/movement-types";
import { TipoPropositoMovkar } from "@/features/movement-types";
import { CiudadSelector } from "@/components/shared/selectors/ciudad-selector";
import { ClienteSelector } from "@/components/shared/selectors/cliente-selector";
import { ProveedorSelector } from "@/components/shared/selectors/proveedor-selector";
import { TipoMovimientoSelector } from "@/components/shared/selectors/tipo-movimiento-selector";
import { GroupSelector } from "@/features/products/selectors/GroupSelector";
import {
  type MovementFormData,
  type LineaFormData,
} from "../schemas/movement-form-schema";
import type { Ciudad } from "@/lib/api/geography";
import type { Proveedor } from "@/lib/api/proveedores";
import type { Almacen } from "../types/server-types";
import type { Grupo } from "@/features/products/types/server-types";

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
  selectedTipoMovimiento: TipoMovimiento | null;
  onTipoMovimientoSelect: (tipo: TipoMovimiento) => void;
}

export function MovementForm({
  form,
  onSubmit,
  onCancel,
  isLoading = false,
  selectedTipoMovimiento,
  onTipoMovimientoSelect,
}: MovementFormProps) {
  const [origenPaisId, setOrigenPaisId] = useState<number | undefined>(
    undefined,
  );
  const [origenPaisNombre, setOrigenPaisNombre] = useState<string>("N/A");
  const [selectedGroup, setSelectedGroup] = useState<Grupo | null>(null);
  // Período activo del usuario
  const { mes: periodoMes, ano: periodoAno } = usePeriodo();
  // Hooks para obtener datos
  const { data: almacenes } = useAlmacenes();

  // Observar campos del formulario
  const tipoMovimientoId = form.watch("MVTipoMovimientoId");
  const almacenId = form.watch("almacenId");
  const modoSalida = form.watch("modoSalida");
  const esCostoTemporalCero = form.watch("MVEsCostoTemporalCero");
  const ciudadId = form.watch("ciudadId");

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
  const esAjuste = selectedTipoMovimiento?.TAjusteInventario === true;
  const mostrarProveedor = selectedTipoMovimiento?.TProv === true;
  const mostrarCliente = selectedTipoMovimiento?.TCliente === true && !esAjuste;

  useEffect(() => {
    if (!mostrarProveedor) {
      setOrigenPaisId(undefined);
      setOrigenPaisNombre("N/A");
    }
  }, [mostrarProveedor]);

  const handleSupplierSelect = (supplier: Proveedor) => {
    const country = supplier.ciudad?.estado?.pais;
    setOrigenPaisId(country?.id);
    setOrigenPaisNombre(country?.nombre || "N/A");
  };

  // Determinar si es una salida
  const esSalida = selectedTipoMovimiento?.TTipo === 2;
  const esEntrada = selectedTipoMovimiento?.TTipo === 1;
  // Pérdida de inventario por calidad: salida forzada a modo manual con un solo lote
  // obligatorio, sin selector de modo ni precio (el costo es el promedio del catálogo).
  const esPerdidaCalidad =
    selectedTipoMovimiento?.TProposito === TipoPropositoMovkar.PERDIDA_CALIDAD;

  useEffect(() => {
    if (!esEntrada) {
      setSelectedGroup(null);
      form.setValue("grupoNro", undefined, { shouldValidate: true });
      form.setValue("MVLote", undefined, { shouldValidate: true });
    }
  }, [esEntrada, form]);

  // Force manual exit mode for quality-loss so the user must pick a specific lot.
  useEffect(() => {
    if (esPerdidaCalidad) {
      form.setValue("modoSalida", "manual", { shouldValidate: true });
    }
  }, [esPerdidaCalidad, form]);

  const handleGroupSelect = (group: Grupo) => {
    setSelectedGroup(group);
    form.setValue("grupoNro", group.GNro, { shouldValidate: true });
  };

  const newLineaDefault: LineaFormData = {
    invcaruniId: 0,
    MVCantidad: 0,
    MVCostoPrecio: 0,
    MVLote: undefined,
    MVLoteNroDocumento: undefined,
    _hasAvgCost: false,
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
                name="MVTipoMovimientoId"
                render={({ field }) => (
                  <TipoMovimientoSelector
                    field={field}
                    initialTipo={null}
                    onTipoMovimientoSelect={onTipoMovimientoSelect}
                    disabled={isLoading}
                  />
                )}
              />

              {esEntrada && (
                <FormField
                  control={form.control}
                  name="MVLote"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lot / PO *</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="Lot or purchase order ref..."
                          {...field}
                          value={field.value ?? ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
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
                render={({ field, fieldState }) => (
                  <CiudadSelector
                    key={almacenId ?? 0}
                    field={field}
                    fieldState={fieldState}
                    initialCiudad={ciudadDefaultDesdeAlmacen}
                  />
                )}
              />
              <FormField
                control={form.control}
                name="MVFecha"
                render={({ field }) => {
                  // Use the user's active period instead of today's calendar month
                  const hoy = new Date();
                  const periodoYear = 2000 + periodoAno;
                  const periodoMonthIdx = periodoMes - 1; // 0-based
                  const periodoFecha = new Date(
                    periodoYear,
                    periodoMonthIdx,
                    1,
                  );
                  const mesActual = format(periodoFecha, "MMMM yyyy", {
                    locale: es,
                  });

                  // For the current month, limit to today; for past months show all days
                  const isCurrentMonth =
                    periodoMes === hoy.getMonth() + 1 &&
                    periodoYear === hoy.getFullYear();
                  const lastDay = isCurrentMonth
                    ? hoy.getDate()
                    : new Date(periodoYear, periodoMes, 0).getDate();
                  const diasDelMes = Array.from(
                    { length: lastDay },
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
                              periodoYear,
                              periodoMonthIdx,
                              dia,
                            );
                            field.onChange(fechaSeleccionada);
                          }}
                          value={
                            field.value &&
                            field.value.getMonth() === periodoMonthIdx &&
                            field.value.getFullYear() === periodoYear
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
              {!esAjuste && esEntrada && (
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
                          Check if you don&apos;t have the supplier&apos;s
                          invoice yet
                        </p>
                      </div>
                    </FormItem>
                  )}
                />
              )}
              {esSalida && !esPerdidaCalidad && (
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
                    <ProveedorSelector
                      field={field}
                      initialSupplier={null}
                      onSupplierSelect={handleSupplierSelect}
                    />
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
            <div className="flex items-center justify-between gap-4">
              <CardTitle>Items</CardTitle>
              <div className="flex items-end gap-5">
                <div className="space-y-1 flex flex-col gap-6">
                  <p className="text-sm font-medium">Origin country</p>
                  <p className="text-sm text-muted-foreground">
                    {origenPaisNombre}
                  </p>
                </div>
                {esEntrada && (
                  <div className="w-42">
                    <FormField
                      control={form.control}
                      name="grupoNro"
                      render={({ field }) => (
                        <GroupSelector
                          field={{
                            value: field.value,
                            onChange: (_value) => {
                              // We store group number from selected group (GNro).
                            },
                          }}
                          initialGroup={selectedGroup}
                          onGroupSelect={handleGroupSelect}
                          disabled={isLoading}
                        />
                      )}
                    />
                  </div>
                )}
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
                          {esPerdidaCalidad ? (
                            <>
                              <TableHead colSpan={2}>Lot</TableHead>
                              <TableHead>Quantity</TableHead>
                            </>
                          ) : (
                            <>
                              <TableHead>Quantity</TableHead>
                              <TableHead>
                                {esSalida
                                  ? "Sale price"
                                  : esAjuste
                                    ? "Unit cost"
                                    : "Inventory cost"}
                              </TableHead>
                              {esSalida && modoSalida === "manual" && (
                                <TableHead colSpan={2}>Lot</TableHead>
                              )}
                            </>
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
                            esCostoTemporalCero={esCostoTemporalCero}
                            esSalida={esSalida}
                            modoSalida={modoSalida ?? "automatico"}
                            paisId={origenPaisId}
                            esAjusteInventario={esAjuste}
                            esPerdidaCalidad={esPerdidaCalidad}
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
