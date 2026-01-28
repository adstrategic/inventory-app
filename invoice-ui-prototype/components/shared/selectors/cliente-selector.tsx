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
import { useClienteSelector } from "./hooks/useClienteSelector";
import { Cliente } from "@/features/clients";

interface ClienteSelectorProps {
  field: {
    value: number | undefined;
    onChange: (value: number) => void;
  };
  initialClient: Cliente | null;
  onClienteSelect?: (cliente: Cliente) => void;
}

export const ClienteSelector = ({
  field,
  initialClient,
  onClienteSelect,
}: ClienteSelectorProps) => {
  const {
    clienteQuery,
    openClientes,
    clientes,
    loadingClientes,
    hasUserInteracted,
    isFetched,
    selectedCliente,
    handleClienteSearch,
    handleClienteSelect,
    toggleClientePopover,
  } = useClienteSelector(initialClient);

  // Función para manejar la selección
  const handleSelect = (cliente: Cliente) => {
    field.onChange(cliente.CId);
    handleClienteSelect(cliente);
    // Ejecutar callback si está definido
    onClienteSelect?.(cliente);
  };

  return (
    <FormItem>
      <FormLabel>Customer *</FormLabel>
      <Popover open={openClientes} onOpenChange={toggleClientePopover}>
        <PopoverTrigger asChild>
          <FormControl>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={openClientes}
              className={cn(
                "w-full justify-between text-left font-normal",
                !selectedCliente && "text-muted-foreground"
              )}
              type="button"
            >
              {selectedCliente
                ? selectedCliente.CRazonSocial
                : "Select customer..."}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </FormControl>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Search customer..."
              value={clienteQuery}
              onValueChange={handleClienteSearch}
            />
            {(loadingClientes || isFetched) && (
              <CommandEmpty>
                {loadingClientes ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="ml-2">Loading...</span>
                  </div>
                ) : (
                  "No customers found."
                )}
              </CommandEmpty>
            )}
            <CommandGroup className="max-h-64 overflow-auto">
              {!hasUserInteracted && (
                <CommandItem disabled>
                  Type to search for a customer...
                </CommandItem>
              )}
              {!loadingClientes &&
                clientes.map((cliente) => (
                  <CommandItem
                    key={cliente.CId}
                    value={cliente.CId.toString()}
                    onSelect={() => handleSelect(cliente)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selectedCliente?.CId === cliente.CId
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                    {cliente.CRazonSocial}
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
