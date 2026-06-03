import { useEffect } from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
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
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { useTipoMovimientoSelector } from "./hooks/useTipoMovimientoSelector";
import type { TipoMovimiento } from "@/features/movement-types";

interface TipoMovimientoSelectorProps {
  field: {
    value: number | undefined;
    onChange: (value: number) => void;
  };
  initialTipo: TipoMovimiento | null;
  onTipoMovimientoSelect?: (tipo: TipoMovimiento) => void;
  disabled?: boolean;
}

export const TipoMovimientoSelector = ({
  field,
  initialTipo,
  onTipoMovimientoSelect,
  disabled = false,
}: TipoMovimientoSelectorProps) => {
  const {
    query,
    open,
    tipos,
    loading,
    isFetched,
    selectedTipo,
    handleSearch,
    handleSelect,
    clearSelectedTipo,
    togglePopover,
  } = useTipoMovimientoSelector(initialTipo);

  const handleItemSelect = (tipo: TipoMovimiento) => {
    field.onChange(tipo.TId);
    handleSelect(tipo);
    onTipoMovimientoSelect?.(tipo);
  };

  useEffect(() => {
    const hasInvalidValue =
      field.value == null ||
      (typeof field.value === "number" && field.value <= 0);
    if (hasInvalidValue && selectedTipo) {
      clearSelectedTipo();
    }
  }, [field.value, selectedTipo, clearSelectedTipo]);

  return (
    <FormItem>
      <FormLabel>Movement Type *</FormLabel>
      <Popover open={open} onOpenChange={togglePopover}>
        <PopoverTrigger asChild>
          <FormControl>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              disabled={disabled}
              className={cn(
                "w-full justify-between text-left font-normal",
                !selectedTipo && "text-muted-foreground",
              )}
              type="button"
            >
              {selectedTipo
                ? `${selectedTipo.TTipo === 1 ? "📈" : "📉"} ${selectedTipo.TAbreviatura}`
                : "Select type..."}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </FormControl>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Search movement type..."
              value={query}
              onValueChange={handleSearch}
            />
            {(loading || isFetched) && (
              <CommandEmpty>
                {loading ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="ml-2">Loading...</span>
                  </div>
                ) : (
                  "No movement types found."
                )}
              </CommandEmpty>
            )}
            <CommandGroup className="max-h-64 overflow-auto">
              {!loading &&
                tipos.map((tipo) => (
                  <CommandItem
                    key={tipo.TId}
                    value={tipo.TId.toString()}
                    onSelect={() => handleItemSelect(tipo)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selectedTipo?.TId === tipo.TId
                          ? "opacity-100"
                          : "opacity-0",
                      )}
                    />
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {tipo.TTipo === 1 ? "📈" : "📉"} {tipo.TAbreviatura}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {tipo.TDescripcion}
                      </span>
                    </div>
                  </CommandItem>
                ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
      <FormMessage />
    </FormItem>
  );
};
