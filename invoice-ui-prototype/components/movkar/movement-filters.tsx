"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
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
import { Calendar } from "@/components/ui/calendar";
import { Search, Calendar as CalendarIcon, Filter, X } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useTiposMovimiento } from "./hooks/useMovimientos";

interface MovementFiltersProps {
  searchTerm: string;
  onSearchChange: (search: string) => void;
  onFilterChange: (filters: {
    tipoMovimiento?: number;
    fechaInicio?: string;
    fechaFin?: string;
    nroDocumento?: number;
  }) => void;
}

export function MovementFilters({
  searchTerm,
  onSearchChange,
  onFilterChange,
}: MovementFiltersProps) {
  const [tipoMovimiento, setTipoMovimiento] = useState<string>("");
  const [fechaInicio, setFechaInicio] = useState<Date>();
  const [fechaFin, setFechaFin] = useState<Date>();
  const [nroDocumento, setNroDocumento] = useState("");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Datos para selectores
  const { data: tiposMovimiento } = useTiposMovimiento();

  // Aplicar filtros
  const handleApplyFilters = () => {
    const filters: any = {};

    if (tipoMovimiento) {
      filters.tipoMovimiento = parseInt(tipoMovimiento);
    }

    if (fechaInicio) {
      filters.fechaInicio = fechaInicio.toISOString().split("T")[0];
    }

    if (fechaFin) {
      filters.fechaFin = fechaFin.toISOString().split("T")[0];
    }

    if (nroDocumento) {
      filters.nroDocumento = parseInt(nroDocumento);
    }

    onFilterChange(filters);
  };

  // Limpiar filtros
  const handleClearFilters = () => {
    setTipoMovimiento("");
    setFechaInicio(undefined);
    setFechaFin(undefined);
    setNroDocumento("");
    onSearchChange("");
    onFilterChange({});
  };

  // Verificar si hay filtros activos
  const hasActiveFilters =
    tipoMovimiento || fechaInicio || fechaFin || nroDocumento || searchTerm;

  return (
    <div className="space-y-4">
      {/* Búsqueda principal */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por producto, proveedor, cliente..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>

        <Button
          variant="outline"
          onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
          className={cn("gap-2", showAdvancedFilters && "bg-gray-100")}
        >
          <Filter className="h-4 w-4" />
          Filtros
        </Button>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClearFilters}
            title="Limpiar filtros"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Filtros avanzados */}
      {showAdvancedFilters && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
          {/* Tipo de Movimiento */}
          <div className="space-y-2">
            <Label htmlFor="tipo-movimiento">Tipo de Movimiento</Label>
            <Select value={tipoMovimiento} onValueChange={setTipoMovimiento}>
              <SelectTrigger id="tipo-movimiento">
                <SelectValue placeholder="Todos los tipos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todos los tipos</SelectItem>
                {tiposMovimiento?.map((tipo) => (
                  <SelectItem key={tipo.TId} value={tipo.TId.toString()}>
                    {tipo.TTipo === 1 ? "📈" : "📉"} {tipo.TDescripcion}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Fecha Inicio */}
          <div className="space-y-2">
            <Label>Fecha Inicio</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !fechaInicio && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {fechaInicio
                    ? format(fechaInicio, "PPP", { locale: es })
                    : "Seleccionar fecha"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={fechaInicio}
                  onSelect={setFechaInicio}
                  initialFocus
                  locale={es}
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Fecha Fin */}
          <div className="space-y-2">
            <Label>Fecha Fin</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !fechaFin && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {fechaFin
                    ? format(fechaFin, "PPP", { locale: es })
                    : "Seleccionar fecha"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={fechaFin}
                  onSelect={setFechaFin}
                  initialFocus
                  locale={es}
                  disabled={(date) =>
                    fechaInicio ? date < fechaInicio : false
                  }
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Número de Documento */}
          <div className="space-y-2">
            <Label htmlFor="nro-documento">Nro. Documento</Label>
            <Input
              id="nro-documento"
              type="number"
              placeholder="Número..."
              value={nroDocumento}
              onChange={(e) => setNroDocumento(e.target.value)}
            />
          </div>

          {/* Botones de acción */}
          <div className="flex items-end gap-2 md:col-span-2 lg:col-span-4">
            <Button onClick={handleApplyFilters} className="flex-1">
              Aplicar Filtros
            </Button>
            <Button variant="outline" onClick={handleClearFilters}>
              Limpiar
            </Button>
          </div>
        </div>
      )}

      {/* Indicador de filtros activos */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Filtros activos:</span>
          {tipoMovimiento && (
            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
              Tipo:{" "}
              {
                tiposMovimiento?.find(
                  (t) => t.TId.toString() === tipoMovimiento
                )?.TDescripcion
              }
            </span>
          )}
          {fechaInicio && (
            <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
              Desde: {format(fechaInicio, "dd/MM/yyyy")}
            </span>
          )}
          {fechaFin && (
            <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
              Hasta: {format(fechaFin, "dd/MM/yyyy")}
            </span>
          )}
          {nroDocumento && (
            <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
              Doc: {nroDocumento}
            </span>
          )}
          {searchTerm && (
            <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded">
              Búsqueda: {searchTerm}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

