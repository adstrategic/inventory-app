"use client";

import { Check, ChevronsUpDown, Loader2, Plus } from "lucide-react";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  FormControl,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePaisSelector } from "./hooks/usePaisSelector";
import { Pais } from "@/lib/api/geography";

export type PaisSelectorOption = Pick<Pais, "id" | "nombre">;

interface PaisSelectorProps {
  value?: number;
  onChange: (id: number | undefined) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  allowAll?: boolean;
  initialPais: PaisSelectorOption | null;
  /** Called after a country is chosen, or with `null` when “All countries” is selected (when `allowAll`). */
  onSelect?: (pais: PaisSelectorOption | null) => void;
  /** When set, shows a “Create new country” row (parent handles navigation/modal). */
  onCreateNew?: () => void;
  /** When false, hides the create-new row even if `onCreateNew` is set. Default true. */
  showCreateNew?: boolean;
}

export function PaisSelector({
  value,
  onChange,
  label = "Origin country",
  placeholder = "Select country",
  disabled = false,
  allowAll = false,
  initialPais,
  onSelect,
  onCreateNew,
  showCreateNew = true,
}: PaisSelectorProps) {
  const hasNoValidSelection = value == null || value <= 0;

  const {
    paisQuery,
    openPaises,
    paises,
    loadingPaises,
    isFetched,
    selectedPais,
    handlePaisSearch,
    togglePaisPopover,
    closePopover,
  } = usePaisSelector(value, initialPais);

  const handleSelect = (pais: PaisSelectorOption | null) => {
    if (pais == null) {
      onChange(undefined);
      closePopover();
      onSelect?.(null);
      return;
    }
    onChange(pais.id);
    closePopover();
    onSelect?.(pais);
  };

  const handleCreateNew = () => {
    closePopover();
    onCreateNew?.();
  };

  return (
    <FormItem>
      <FormLabel>{label}</FormLabel>
      <Popover open={openPaises} onOpenChange={togglePaisPopover}>
        <PopoverTrigger asChild>
          <FormControl>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={openPaises}
              disabled={disabled}
              className={cn(
                "w-full justify-between text-left font-normal",
                !selectedPais &&
                  hasNoValidSelection &&
                  !allowAll &&
                  "text-muted-foreground",
              )}
              type="button"
            >
              {allowAll && hasNoValidSelection
                ? "All countries"
                : selectedPais?.nombre || placeholder}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </FormControl>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Search country..."
              value={paisQuery}
              onValueChange={handlePaisSearch}
            />
            <CommandGroup className="max-h-64 overflow-auto">
              {showCreateNew && onCreateNew ? (
                <CommandItem
                  value="create-new-pais"
                  onSelect={handleCreateNew}
                  className="font-medium"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  <span>Create new country</span>
                </CommandItem>
              ) : null}
              {allowAll && (
                <CommandItem value="all" onSelect={() => handleSelect(null)}>
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      hasNoValidSelection ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <span className="font-medium">All countries</span>
                </CommandItem>
              )}
              {loadingPaises && (
                <CommandItem disabled>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </CommandItem>
              )}
              {!loadingPaises && isFetched && paises.length === 0 && (
                <CommandItem disabled>No countries found.</CommandItem>
              )}
              {!loadingPaises &&
                paises.map((pais) => (
                  <CommandItem
                    key={pais.id}
                    value={pais.id.toString()}
                    onSelect={() => handleSelect(pais)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === pais.id ? "opacity-100" : "opacity-0",
                      )}
                    />
                    <span>{pais.nombre}</span>
                  </CommandItem>
                ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
      <FormMessage />
    </FormItem>
  );
}
