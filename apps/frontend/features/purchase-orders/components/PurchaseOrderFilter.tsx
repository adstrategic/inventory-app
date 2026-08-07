"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface PurchaseOrderFilterProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

/**
 * Search bar for the purchase orders list. Purely presentational — debouncing is
 * handled by the parent via useDebouncedTableParams.
 */
export function PurchaseOrderFilter({
  searchTerm,
  onSearchChange,
}: PurchaseOrderFilterProps) {
  return (
    <div className="relative max-w-sm">
      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input
        placeholder="Search by number or supplier..."
        className="pl-8"
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>
  );
}
