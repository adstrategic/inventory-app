"use client";

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface KardexFiltersProps {
  searchTerm: string;
  onSearchChange: (search: string) => void;
  onFilterChange: (filter: any) => void;
}

export function KardexFilters({
  searchTerm,
  onSearchChange,
  onFilterChange,
}: KardexFiltersProps) {
  return (
    <div className="flex items-center gap-4">
      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Search kardex..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Future filter options can be added here */}
      {/* For example: warehouse filter, product group filter, etc. */}
    </div>
  );
}
