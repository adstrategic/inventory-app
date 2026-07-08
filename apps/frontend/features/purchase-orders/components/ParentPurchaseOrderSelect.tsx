"use client";

import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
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
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { purchaseOrderApi } from "../services/purchase-order-api";

interface Props {
  value: number | null | undefined;
  onChange: (value: number) => void;
}

/**
 * Searchable selector of MAIN purchase orders, used as the parent of a
 * SECONDARY purchase order.
 */
export function ParentPurchaseOrderSelect({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const { data, isFetching } = useQuery({
    queryKey: ["purchaseOrders", "main-orders", search],
    queryFn: () => purchaseOrderApi.listMainOrders(search || undefined),
    enabled: open,
  });

  const options = data?.data || [];
  const selected = options.find((o) => o.POGId === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {selected
            ? `PO #${selected.POGNro} — ${selected.mproved?.MPDescripcion ?? ""}`
            : value
              ? `PO (id ${value})`
              : "Select main purchase order..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search main purchase orders..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            <CommandEmpty>
              {isFetching ? "Loading..." : "No main purchase orders found"}
            </CommandEmpty>
            <CommandGroup>
              {options.map((po) => (
                <CommandItem
                  key={po.POGId}
                  value={String(po.POGId)}
                  onSelect={() => {
                    onChange(po.POGId);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === po.POGId ? "opacity-100" : "opacity-0",
                    )}
                  />
                  PO #{po.POGNro} — {po.mproved?.MPDescripcion ?? ""}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
