"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ChevronsUpDown, Trash2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LoteDisponible } from "../types/server-types";

export interface LoteSeleccionado {
  lote: string;
  nroDocumento: string;
  cantidad: number;
  existenciaDisponible: number;
}

interface LoteSelectorProps {
  lotesDisponibles: LoteDisponible[];
  lotesSeleccionados: LoteSeleccionado[];
  isLoading?: boolean;
  onChange: (lotes: LoteSeleccionado[]) => void;
}

export function LoteSelector({
  lotesDisponibles,
  lotesSeleccionados,
  isLoading = false,
  onChange,
}: LoteSelectorProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Filtrar lotes disponibles que no han sido seleccionados
  const lotesNoSeleccionados = useMemo(() => {
    return lotesDisponibles.filter((lote) => {
      return !lotesSeleccionados.some(
        (sel) => sel.lote === lote.KLLote && sel.nroDocumento === lote.KLNroDocumento
      );
    });
  }, [lotesDisponibles, lotesSeleccionados]);

  // Filtrar por búsqueda
  const lotesFiltrados = useMemo(() => {
    if (!searchQuery) return lotesNoSeleccionados;
    return lotesNoSeleccionados.filter((lote) =>
      lote.KLLote.toString().includes(searchQuery)
    );
  }, [lotesNoSeleccionados, searchQuery]);

  // Calcular total de cantidad seleccionada
  const totalCantidad = useMemo(() => {
    return lotesSeleccionados.reduce((sum, lote) => sum + lote.cantidad, 0);
  }, [lotesSeleccionados]);

  // Add lot on select: new entry with full available, or add to existing quantity (capped)
  const handleSelectLote = (lote: LoteDisponible) => {
    const disponible = Number(lote.KLExistenciaFin);
    const existing = lotesSeleccionados.find(
      (sel) => sel.lote === lote.KLLote && sel.nroDocumento === lote.KLNroDocumento
    );
    if (existing) {
      const newCantidad = Math.min(
        existing.cantidad + disponible,
        existing.existenciaDisponible
      );
      onChange(
        lotesSeleccionados.map((l) =>
          l.lote === lote.KLLote && l.nroDocumento === lote.KLNroDocumento
            ? { ...l, cantidad: newCantidad }
            : l
        )
      );
    } else {
      const nuevoLote: LoteSeleccionado = {
        lote: lote.KLLote,
        nroDocumento: lote.KLNroDocumento,
        cantidad: disponible,
        existenciaDisponible: disponible,
      };
      onChange([...lotesSeleccionados, nuevoLote]);
    }
    setOpen(false);
    setSearchQuery("");
  };

  const handleRemoverLote = (lote: string, nroDocumento: string) => {
    onChange(
      lotesSeleccionados.filter(
        (l) => !(l.lote === lote && l.nroDocumento === nroDocumento)
      )
    );
  };

  const handleCantidadChange = (
    lote: string,
    nroDocumento: string,
    nuevaCantidad: number,
  ) => {
    onChange(
      lotesSeleccionados.map((l) =>
        l.lote === lote && l.nroDocumento === nroDocumento
          ? { ...l, cantidad: nuevaCantidad }
          : l
      )
    );
  };

  return (
    <div className="space-y-4">
      {/* Selector de lote */}
      <div className="space-y-2">
        <Label>Select Lot</Label>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-full justify-between"
              disabled={isLoading || lotesNoSeleccionados.length === 0}
              type="button"
            >
              Select a lot...
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-full p-0" align="start">
            <Command>
              <CommandInput
                placeholder="Search lot..."
                value={searchQuery}
                onValueChange={setSearchQuery}
              />
              <CommandEmpty>
                {isLoading ? "Loading..." : "No lots found"}
              </CommandEmpty>
              <CommandGroup className="max-h-64 overflow-auto">
                {lotesFiltrados.map((lote) => (
                  <CommandItem
                    key={lote.KLId}
                    value={lote.KLLote.toString()}
                    onSelect={() => handleSelectLote(lote)}
                  >
                    <div className="flex-1">
                      <div className="font-medium">
                        Lot {lote.KLLote} (Doc: {lote.KLNroDocumento})
                      </div>
                      <div className="text-xs text-gray-500">
                        Available: {Number(lote.KLExistenciaFin).toFixed(2)} ·
                        Cost: ${Number(lote.KLCostoPromedio).toFixed(2)} ·{" "}
                        {lote.ciudad.nombre}
                      </div>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {/* Lista de lotes seleccionados */}
      {lotesSeleccionados.length > 0 && (
        <div className="space-y-2">
          <Label>Selected Lots</Label>
          <div className="border rounded-md divide-y">
            {lotesSeleccionados.map((lote) => {
              const excedeCantidad = lote.cantidad > lote.existenciaDisponible;
              return (
                <div
                  key={`${lote.lote}-${lote.nroDocumento}`}
                  className="p-3 flex items-center gap-3 hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="font-medium">
                      Lot {lote.lote} (Doc: {lote.nroDocumento})
                    </div>
                    <div className="text-xs text-gray-500">
                      Available: {lote.existenciaDisponible.toFixed(2)}
                    </div>
                  </div>
                  <div className="w-32">
                    <Input
                      type="number"
                      step="0.01"
                      value={lote.cantidad}
                      onChange={(e) =>
                        handleCantidadChange(
                          lote.lote,
                          lote.nroDocumento,
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className={cn(
                        excedeCantidad && "border-red-500 focus:ring-red-500"
                      )}
                    />
                    {excedeCantidad && (
                      <p className="text-xs text-red-600 mt-1">
                        Exceeds available
                      </p>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoverLote(lote.lote, lote.nroDocumento)}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              );
            })}
          </div>

          {/* Total */}
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded-md">
            <span className="font-medium">Total quantity:</span>
            <span className="text-lg font-bold">
              {totalCantidad.toFixed(2)}
            </span>
          </div>
        </div>
      )}

      {/* Mensaje si no hay lotes disponibles */}
      {!isLoading && lotesDisponibles.length === 0 && (
        <div className="text-sm text-gray-500 p-4 bg-gray-50 rounded-md text-center">
          No lots available for the selected product and warehouse
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center p-4 text-gray-500">
          <Loader2 className="h-5 w-5 animate-spin mr-2" />
          Loading available lots...
        </div>
      )}
    </div>
  );
}
