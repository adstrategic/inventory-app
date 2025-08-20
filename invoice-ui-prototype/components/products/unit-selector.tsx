import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { useState, useEffect } from "react";
import { useUnits } from "../units/hooks/useUnits";
import { UnitForm } from "../units/unit-form";
import { Unidad } from "@/lib/api/unidades";
import { useUnitActions } from "../units/hooks/useUnitActions";

interface UnitSelectorProps {
  selectedUnit: null | Unidad;
  onUnitSelect: (unitId: number) => void;
  error?: string;
  disabled?: boolean;
}

export const UnitSelector = ({
  selectedUnit,
  onUnitSelect,
  error,
  disabled = false,
}: UnitSelectorProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedUnidad, setSelectedUnidad] = useState<Unidad | null>(null);
  const [defaultUnitName, setDefaultUnitName] = useState("");

  const { handleCrearUnidad, isCreating } = useUnitActions();

  const {
    data: unidadesResponse,
    isLoading,
    isFetching,
  } = useUnits({
    search: query.length > 0 ? query : undefined,
  });

  const unidades = unidadesResponse?.data || [];

  // Encontrar la unidad seleccionada
  useEffect(() => {
    if (selectedUnit) {
      setSelectedUnidad(selectedUnit);
    } else {
      setSelectedUnidad(null);
    }
  }, [selectedUnit]);

  const handleUnitSelect = (unidad: Unidad) => {
    setSelectedUnidad(unidad);
    onUnitSelect(unidad.UMId);
    setOpen(false);
  };

  const handleOpenCreateDialog = () => {
    setDefaultUnitName(query); // Guardar el valor de búsqueda
    setShowCreateDialog(true);
    setOpen(false);
  };

  const handleUnitCreated = async (data: any) => {
    try {
      const result = await handleCrearUnidad(data);

      if (result) {
        setSelectedUnidad(result);
        onUnitSelect(result.UMId);
      }
    } catch (error) {
      console.error("Error al crear unidad:", error);
      throw error;
    }
  };

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={`w-full text-wrap h-auto justify-between ${
              error ? "border-red-500" : ""
            }`}
            disabled={disabled}
            type="button"
          >
            {selectedUnidad
              ? `${selectedUnidad.UMNombre} - ${selectedUnidad.UMDescripcion}`
              : "Seleccionar unidad..."}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0">
          <Command>
            <CommandInput
              placeholder="Buscar unidad..."
              value={query}
              onValueChange={setQuery}
            />
            <CommandEmpty>
              {isFetching ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  Cargando...
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 p-4">
                  <p className="text-sm text-muted-foreground">
                    No se encontraron unidades
                  </p>
                  <Button
                    size="sm"
                    onClick={handleOpenCreateDialog}
                    className="mt-2"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Crear Nueva Unidad
                  </Button>
                </div>
              )}
            </CommandEmpty>
            <CommandGroup className="max-h-64 overflow-auto">
              {unidades.map((unidad) => (
                <CommandItem
                  key={unidad.UMId}
                  value={`${unidad.UMNombre} ${unidad.UMDescripcion}`}
                  onSelect={() => handleUnitSelect(unidad)}
                >
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      selectedUnidad?.UMId === unidad.UMId
                        ? "opacity-100"
                        : "opacity-0"
                    }`}
                  />
                  {unidad.UMNombre} - {unidad.UMDescripcion}
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>

      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}

      <UnitForm
        isDialogOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        unidadAEditar={null}
        onSubmit={handleUnitCreated}
        isLoading={isCreating}
        defaultUnitName={defaultUnitName}
      />
    </>
  );
};
