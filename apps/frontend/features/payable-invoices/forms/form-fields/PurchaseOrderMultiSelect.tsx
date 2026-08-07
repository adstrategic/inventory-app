"use client";

import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { useEligiblePurchaseOrders } from "../../hooks/usePayableInvoices";
import type { ServerEligiblePurchaseOrder } from "../../types/server-types";

interface Props {
  selected: ServerEligiblePurchaseOrder[];
  onToggle: (po: ServerEligiblePurchaseOrder) => void;
}

/**
 * Searchable multi-select of purchase orders eligible for invoicing: MAIN,
 * issued, and with at least one package list pending cost. POs without a
 * pending package list are not listed (they have nothing to invoice here).
 * Once a PO is selected, POs of other suppliers are disabled — a payable
 * invoice covers a single supplier.
 */
export function PurchaseOrderMultiSelect({ selected, onToggle }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const { data: options = [], isFetching } = useEligiblePurchaseOrders(
    search || undefined,
    open,
  );

  const selectedIds = new Set(selected.map((po) => po.POGId));
  const supplierId = selected[0]?.POGProveedorId ?? null;

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            {selected.length > 0
              ? `${selected.length} purchase order${selected.length === 1 ? "" : "s"} selected`
              : "Select purchase orders..."}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
          <Command shouldFilter={false}>
            <CommandInput
              placeholder="Search by PO number or supplier..."
              value={search}
              onValueChange={setSearch}
            />
            <CommandList>
              <CommandEmpty>
                {isFetching
                  ? "Loading..."
                  : "No eligible purchase orders. Only issued main purchase orders with at least one package list pending cost can be invoiced here."}
              </CommandEmpty>
              <CommandGroup>
                {options.map((po) => {
                  const isSelected = selectedIds.has(po.POGId);
                  const otherSupplier =
                    supplierId != null &&
                    po.POGProveedorId !== supplierId &&
                    !isSelected;
                  return (
                    <CommandItem
                      key={po.POGId}
                      value={String(po.POGId)}
                      disabled={otherSupplier}
                      onSelect={() => onToggle(po)}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          isSelected ? "opacity-100" : "opacity-0",
                        )}
                      />
                      <div className="flex flex-col">
                        <span>
                          PO #{po.POGNro} — {po.mproved?.MPDescripcion ?? ""}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {po.packageLists.length} pending package list
                          {po.packageLists.length === 1 ? "" : "s"}
                          {otherSupplier
                            ? " · Different supplier — an invoice covers a single supplier"
                            : ""}
                        </span>
                      </div>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.map((po) => (
            <Badge
              key={po.POGId}
              variant="secondary"
              className="cursor-pointer"
              onClick={() => onToggle(po)}
            >
              PO #{po.POGNro} ✕
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
