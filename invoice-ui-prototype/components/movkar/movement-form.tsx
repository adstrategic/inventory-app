"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { Calendar } from "@/components/ui/calendar";
import {
  Calendar as CalendarIcon,
  Loader2,
  Check,
  ChevronsUpDown,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import {
  useTiposMovimiento,
  useProductos,
  useAlmacenes,
  useProveedores,
  useClientes,
} from "./hooks/useMovimientos";
import { useMovimientoFormActions } from "./hooks/useMovimientoActions";
import { useCitySelector } from "./hooks/useCitySelector";
import type { CrearMovimientoData } from "@/lib/api/movimientos";

// Schema de validación
const movementFormSchema = z.object({
  tipoMovimientoId: z.number({
    required_error: "Seleccione el tipo de movimiento",
  }),
  productoId: z.number({
    required_error: "Seleccione el producto",
  }),
  almacenId: z.number({
    required_error: "Seleccione el almacén",
  }),
  ciudadId: z.number({
    required_error: "Seleccione la ciudad",
  }),
  lote: z.number().min(1, "El lote debe ser mayor a 0"),
  fecha: z.date({
    required_error: "Seleccione la fecha del movimiento",
  }),
  cantidad: z.number().min(0.01, "La cantidad debe ser mayor a 0"),
  costoPrecio: z.number().min(0, "El costo/precio debe ser mayor o igual a 0"),
  nroDocumento: z.number().min(1, "El número de documento es requerido"),
  pedido: z.number().min(0).default(0),
  descuento: z.number().min(0).default(0),
  impuesto: z.number().min(0).default(0),
  proveedorId: z.number().optional(),
  clienteId: z.number().optional(),
});

type MovementFormData = z.infer<typeof movementFormSchema>;

interface MovementFormProps {
  onSubmit: (data: CrearMovimientoData) => Promise<void>;
  isLoading?: boolean;
}

export function MovementForm({
  onSubmit,
  isLoading = false,
}: MovementFormProps) {
  const [searchProducto, setSearchProducto] = useState("");
  const [searchProveedor, setSearchProveedor] = useState("");
  const [searchCliente, setSearchCliente] = useState("");

  const form = useForm<MovementFormData>({
    resolver: zodResolver(movementFormSchema),
    defaultValues: {
      pedido: 0,
      descuento: 0,
      impuesto: 0,
    },
  });

  const { selectedTipo, setSelectedTipo, resetForm } =
    useMovimientoFormActions();

  // Hook para selector de ciudades
  const {
    ciudadQuery,
    selectedCiudad,
    openCiudades,
    ciudades,
    loadingCiudades,
    handleCiudadSelect,
    handleCiudadSearch,
    toggleCiudadPopover,
    clearCiudadSelection,
  } = useCitySelector();

  // Hooks para obtener datos
  const { data: tiposMovimiento } = useTiposMovimiento();
  const { data: productos } = useProductos(searchProducto);
  const { data: almacenes } = useAlmacenes();
  const { data: proveedores } = useProveedores(searchProveedor);
  const { data: clientes } = useClientes(searchCliente);

  // Observar el tipo de movimiento seleccionado
  const tipoMovimientoId = form.watch("tipoMovimientoId");
  const tipoMovimientoSeleccionado = tiposMovimiento?.find(
    (tipo) => tipo.TId === tipoMovimientoId
  );

  // Manejar envío del formulario
  const handleSubmit = async (data: MovementFormData) => {
    try {
      // Verificar que se haya seleccionado una ciudad
      if (!selectedCiudad) {
        form.setError("ciudadId", {
          type: "manual",
          message: "Debe seleccionar una ciudad",
        });
        return;
      }

      const movimientoData: CrearMovimientoData = {
        movimiento: {
          MVTipoMovimientoId: data.tipoMovimientoId,
          MVLote: data.lote,
          MVProveedorId: data.proveedorId || null,
          MVClienteId: data.clienteId || null,
          MVFecha: data.fecha.toISOString(),
          MVPedido: data.pedido,
          MVNroDocumento: data.nroDocumento,
          MVCantidad: data.cantidad,
          MVCostoPrecio: data.costoPrecio,
          MVDescuento: data.descuento,
          MVImpuesto: data.impuesto,
          kardexLoteId: 1, // Se calculará en el backend
        },
        invcaruniId: data.productoId,
        almacenId: data.almacenId,
        ciudadId: selectedCiudad.id,
        fechaKardex: data.fecha.toISOString(),
      };

      await onSubmit(movimientoData);

      // Resetear formulario en caso de éxito
      form.reset();
      resetForm();
      clearCiudadSelection();
    } catch (error) {
      // El error se maneja en el componente padre
      console.error("Error en formulario:", error);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Tipo de Movimiento */}
          <FormField
            control={form.control}
            name="tipoMovimientoId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo de Movimiento *</FormLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(parseInt(value));
                    setSelectedTipo(parseInt(value));
                  }}
                  value={field.value?.toString()}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione el tipo..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {tiposMovimiento?.map((tipo) => (
                      <SelectItem key={tipo.TId} value={tipo.TId.toString()}>
                        {tipo.TTipo === 1 ? "📈" : "📉"} {tipo.TDescripcion}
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
            name="productoId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Producto *</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(parseInt(value))}
                  value={field.value?.toString()}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione el producto..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <div className="p-2">
                      <Input
                        placeholder="Buscar producto..."
                        value={searchProducto}
                        onChange={(e) => setSearchProducto(e.target.value)}
                        className="mb-2"
                      />
                    </div>
                    {productos?.map((producto) => (
                      <SelectItem
                        key={producto.CKId}
                        value={producto.CKId.toString()}
                      >
                        <div>
                          <div className="font-medium">
                            {producto.CKDescripcion}
                          </div>
                          <div className="text-xs text-gray-500">
                            Ref: {producto.CKReferencia}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Almacén */}
          <FormField
            control={form.control}
            name="almacenId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Almacén *</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(parseInt(value))}
                  value={field.value?.toString()}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione el almacén..." />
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
              <FormItem>
                <FormLabel>Ciudad *</FormLabel>
                <Popover open={openCiudades} onOpenChange={toggleCiudadPopover}>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openCiudades}
                        className={cn(
                          "w-full justify-between text-left font-normal",
                          !selectedCiudad && "text-muted-foreground"
                        )}
                        type="button"
                      >
                        {selectedCiudad
                          ? selectedCiudad.label
                          : "Seleccione la ciudad..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command>
                      <CommandInput
                        placeholder="Buscar ciudad..."
                        value={ciudadQuery}
                        onValueChange={handleCiudadSearch}
                      />
                      <CommandEmpty>
                        {loadingCiudades
                          ? "Cargando..."
                          : "No se encontraron ciudades"}
                      </CommandEmpty>
                      <CommandGroup className="max-h-64 overflow-auto">
                        {ciudades?.map((ciudad) => (
                          <CommandItem
                            key={ciudad.id}
                            value={ciudad.label}
                            onSelect={() => {
                              handleCiudadSelect(ciudad);
                              field.onChange(ciudad.id);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                selectedCiudad?.id === ciudad.id
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            {ciudad.label}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </Command>
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Lote */}
          <FormField
            control={form.control}
            name="lote"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Lote *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Número de lote..."
                    {...field}
                    onChange={(e) =>
                      field.onChange(parseInt(e.target.value) || 0)
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Fecha */}
          <FormField
            control={form.control}
            name="fecha"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fecha *</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value
                          ? format(field.value, "PPP", { locale: es })
                          : "Seleccione la fecha"}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) =>
                        date > new Date() || date < new Date("1900-01-01")
                      }
                      initialFocus
                      locale={es}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Cantidad */}
          <FormField
            control={form.control}
            name="cantidad"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cantidad *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    {...field}
                    onChange={(e) =>
                      field.onChange(parseFloat(e.target.value) || 0)
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Costo/Precio */}
          <FormField
            control={form.control}
            name="costoPrecio"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  {tipoMovimientoSeleccionado?.TTipo === 1 ? "Costo" : "Precio"}{" "}
                  *
                </FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    {...field}
                    onChange={(e) =>
                      field.onChange(parseFloat(e.target.value) || 0)
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Número de Documento */}
          <FormField
            control={form.control}
            name="nroDocumento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nro. Documento *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Número de documento..."
                    {...field}
                    onChange={(e) =>
                      field.onChange(parseInt(e.target.value) || 0)
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Pedido */}
          <FormField
            control={form.control}
            name="pedido"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pedido</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="0"
                    {...field}
                    onChange={(e) =>
                      field.onChange(parseInt(e.target.value) || 0)
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Proveedor - Solo para entradas */}
          {tipoMovimientoSeleccionado?.TTipo === 1 &&
            tipoMovimientoSeleccionado.TProv && (
              <FormField
                control={form.control}
                name="proveedorId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Proveedor *</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione el proveedor..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <div className="p-2">
                          <Input
                            placeholder="Buscar proveedor..."
                            value={searchProveedor}
                            onChange={(e) => setSearchProveedor(e.target.value)}
                            className="mb-2"
                          />
                        </div>
                        {proveedores?.map((proveedor) => (
                          <SelectItem
                            key={proveedor.MPId}
                            value={proveedor.MPId.toString()}
                          >
                            <div>
                              <div className="font-medium">
                                {proveedor.MPDescripcion}
                              </div>
                              <div className="text-xs text-gray-500">
                                NIT: {proveedor.MPNro}
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

          {/* Cliente - Solo para salidas */}
          {tipoMovimientoSeleccionado?.TTipo === 2 &&
            tipoMovimientoSeleccionado.TProv && (
              <FormField
                control={form.control}
                name="clienteId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cliente *</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione el cliente..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <div className="p-2">
                          <Input
                            placeholder="Buscar cliente..."
                            value={searchCliente}
                            onChange={(e) => setSearchCliente(e.target.value)}
                            className="mb-2"
                          />
                        </div>
                        {clientes?.map((cliente) => (
                          <SelectItem
                            key={cliente.CId}
                            value={cliente.CId.toString()}
                          >
                            <div>
                              <div className="font-medium">
                                {cliente.CNombreCliente}
                              </div>
                              <div className="text-xs text-gray-500">
                                NIT: {cliente.CNitCedula.toString()}
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

          {/* Descuento */}
          <FormField
            control={form.control}
            name="descuento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descuento</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    {...field}
                    onChange={(e) =>
                      field.onChange(parseFloat(e.target.value) || 0)
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Impuesto */}
          <FormField
            control={form.control}
            name="impuesto"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Impuesto</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    {...field}
                    onChange={(e) =>
                      field.onChange(parseFloat(e.target.value) || 0)
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Botones */}
        <div className="flex justify-end gap-2 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              form.reset();
              resetForm();
              clearCiudadSelection();
            }}
            disabled={isLoading}
          >
            Limpiar
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Crear Movimiento
          </Button>
        </div>
      </form>
    </Form>
  );
}
