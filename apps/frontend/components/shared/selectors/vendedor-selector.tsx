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
import { useVendedorSelector } from "./hooks/useVendedorSelector";
import { Vendedor } from "@/features/vendedores";

interface VendedorSelectorProps {
  field: {
    value: number | null;
    onChange: (value: number | null) => void;
  };
  initialVendor: Vendedor | null;
}

export const VendedorSelector = ({
  field,
  initialVendor,
}: VendedorSelectorProps) => {
  const {
    vendedorQuery,
    openVendedores,
    vendedores,
    loadingVendedores,
    isFetched,
    hasUserInteracted,
    selectedVendedor,
    handleVendedorSearch,
    toggleVendedorPopover,
    handleVendedorSelect,
    handleVendedorClear,
  } = useVendedorSelector(initialVendor);

  const handleSelectNone = () => {
    field.onChange(null);
    handleVendedorClear();
  };

  const handleSelect = (vendedor: Vendedor) => {
    field.onChange(vendedor.VId);
    handleVendedorSelect(vendedor);
  };

  return (
    <FormItem>
      <FormLabel>Vendor</FormLabel>
      <Popover open={openVendedores} onOpenChange={toggleVendedorPopover}>
        <PopoverTrigger asChild>
          <FormControl>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={openVendedores}
              className={cn(
                "w-full justify-between text-left font-normal",
                !selectedVendedor && "text-muted-foreground"
              )}
              type="button"
            >
              {selectedVendedor ? selectedVendedor.VNombre : "Select vendor"}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </FormControl>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Search vendor..."
              value={vendedorQuery}
              onValueChange={handleVendedorSearch}
            />
            {(loadingVendedores || isFetched) && (
              <CommandEmpty>
                {loadingVendedores ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="ml-2">Loading...</span>
                  </div>
                ) : (
                  "No vendors found."
                )}
              </CommandEmpty>
            )}
            <CommandGroup className="max-h-64 overflow-auto">
              {/* {!loadingVendedores && (
                <CommandItem value="none" onSelect={handleSelectNone}>
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      !selectedVendedor ? "opacity-100" : "opacity-0"
                    )}
                  />
                  None
                </CommandItem>
              )} */}

              {!hasUserInteracted && (
                <CommandItem disabled>
                  Type to search for a vendor...
                </CommandItem>
              )}

              {!loadingVendedores &&
                vendedores.map((v) => (
                  <CommandItem
                    key={v.VId}
                    value={v.VId.toString()}
                    onSelect={() => handleSelect(v)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selectedVendedor?.VId === v.VId
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                    {v.VNombre}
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
