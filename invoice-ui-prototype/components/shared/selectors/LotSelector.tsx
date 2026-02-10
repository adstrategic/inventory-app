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
import { FormControl, FormItem, FormMessage } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { useLotSelector } from "./hooks/useLotSelector";

interface LotSelectorProps {
  field: {
    value: { lote: number; nroDocumento: string } | undefined;
    onChange: (value: { lote: number; nroDocumento: string } | undefined) => void;
  };
  productoId?: number;
  almacenId?: number;
  excludedLots?: Array<{ lote: number; nroDocumento: string }>;
  disabled?: boolean;
  isLoadingAlmacen?: boolean;
}

export const LotSelector = ({
  field,
  productoId,
  almacenId,
  excludedLots = [],
  disabled = false,
  isLoadingAlmacen = false,
}: LotSelectorProps) => {
  const {
    open,
    searchQuery,
    lotesFiltrados,
    lotesDisponiblesFiltrados,
    loadingLotes,
    allLotsSelected,
    getSelectedLoteDetails,
    handleSearch,
    togglePopover,
  } = useLotSelector({
    productoId,
    almacenId,
    excludedLots,
    currentLote: field.value,
  });

  const selectedLoteDetails = getSelectedLoteDetails(field.value);

  // Handle lot selection
  const handleSelect = (lote: { KLLote: number; KLNroDocumento: string }) => {
    field.onChange({
      lote: lote.KLLote,
      nroDocumento: lote.KLNroDocumento,
    });
    togglePopover(false);
  };

  // Get button text based on state
  const getButtonText = () => {
    if (selectedLoteDetails) {
      return `Lote ${selectedLoteDetails.KLLote} (Doc: ${selectedLoteDetails.KLNroDocumento}) - ${Number(
        selectedLoteDetails.KLExistenciaFin
      ).toFixed(2)} disponibles`;
    }
    if (allLotsSelected) return "All lots selected";
    if (!productoId) return "Select product first";
    if (!almacenId) return "Select warehouse first";
    if (lotesDisponiblesFiltrados.length === 0) return "No available lots";
    return "Select lot...";
  };

  const isDisabled =
    disabled ||
    !productoId ||
    !almacenId ||
    loadingLotes ||
    isLoadingAlmacen ||
    allLotsSelected ||
    lotesDisponiblesFiltrados.length === 0;

  return (
    <FormItem>
      <Popover open={open} onOpenChange={togglePopover}>
        <PopoverTrigger asChild>
          <FormControl>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className={cn(
                "w-full justify-between text-left font-normal",
                !selectedLoteDetails && "text-muted-foreground"
              )}
              type="button"
              disabled={isDisabled}
            >
              {getButtonText()}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </FormControl>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Search lot or document..."
              value={searchQuery}
              onValueChange={handleSearch}
            />
            <CommandEmpty>
              {loadingLotes || isLoadingAlmacen ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="ml-2">Loading...</span>
                </div>
              ) : (
                "No lots found."
              )}
            </CommandEmpty>
            <CommandGroup className="max-h-64 overflow-auto">
              {lotesFiltrados.map((lote) => (
                <CommandItem
                  key={lote.KLId}
                  value={lote.KLId.toString()}
                  onSelect={() => handleSelect(lote)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      selectedLoteDetails &&
                        selectedLoteDetails.KLLote === lote.KLLote &&
                        selectedLoteDetails.KLNroDocumento ===
                          lote.KLNroDocumento
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                  <div className="flex flex-col">
                    <span className="font-medium">
                      Lote {lote.KLLote} (Doc: {lote.KLNroDocumento})
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Available: {Number(lote.KLExistenciaFin).toFixed(2)} ·
                      Cost: ${Number(lote.KLCostoPromedio).toFixed(2)} ·{" "}
                      {lote.ciudad.nombre}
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
