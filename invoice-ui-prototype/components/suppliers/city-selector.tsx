import { Check, ChevronsUpDown } from "lucide-react";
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
import { useCitySelector } from "./hooks/useCitySelector";

interface CitySelectorProps {
  selectedCiudad: number;
  onCiudadSelect: (ciudadId: number) => void;
  error?: string;
  initialCiudad?: any; // Añadir esta prop
}

export const CitySelector = ({
  onCiudadSelect,
  error,
  initialCiudad, // Añadir esta prop
}: CitySelectorProps) => {
  const {
    ciudadQuery,
    selectedCiudad: selectedCiudadOption,
    openCiudades,
    ciudades,
    loadingCiudades,
    handleCiudadSelect,
    handleCiudadSearch,
    toggleCiudadPopover,
  } = useCitySelector(initialCiudad); // Pasar initialCiudad al hook

  const handleSelect = (ciudad: any) => {
    handleCiudadSelect(ciudad);
    onCiudadSelect(ciudad.id);
  };

  return (
    <div className="space-y-2">
      <Popover open={openCiudades} onOpenChange={toggleCiudadPopover}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={openCiudades}
            className={`w-full text-wrap h-auto justify-between ${
              error ? "border-red-500" : ""
            }`}
            type="button"
          >
            {selectedCiudadOption
              ? selectedCiudadOption.label
              : "Select city..."}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0">
          <Command>
            <CommandInput
              placeholder="Search city..."
              value={ciudadQuery}
              onValueChange={handleCiudadSearch}
            />
            <CommandEmpty>
              {loadingCiudades ? "Loading..." : "No cities found"}
            </CommandEmpty>
            <CommandGroup className="max-h-64 overflow-auto">
              {ciudades?.map((ciudad) => (
                <CommandItem
                  key={ciudad.id}
                  value={ciudad.label}
                  onSelect={() => handleSelect(ciudad)}
                >
                  <Check
                    className={`mr-2 h-4 w-4 ${
                      selectedCiudadOption?.id === ciudad.id
                        ? "opacity-100"
                        : "opacity-0"
                    }`}
                  />
                  {ciudad.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
    </div>
  );
};
