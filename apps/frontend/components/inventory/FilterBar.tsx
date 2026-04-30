"use client";

import React from "react";
import { FilterState, InventoryFilterOptions } from "./types";
import { 
  Select, 
  SelectTrigger, 
  SelectValue, 
  SelectContent, 
  SelectItem 
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { List, LayoutList, RotateCcw } from "lucide-react";

interface FilterBarProps {
  filters: FilterState;
  setFilters: (filters: FilterState) => void;
  resetFilters: () => void;
  options: InventoryFilterOptions;
}

export function FilterBar({
  filters,
  setFilters,
  resetFilters,
  options,
}: FilterBarProps) {
  const updateFilter = (k: keyof FilterState, v: any) => {
    setFilters({ ...filters, [k]: v });
  };

  return (
    <div className="sticky top-0 z-10 bg-[#F8FAFA] pb-4 pt-2 -mt-2">
      <div className="flex flex-col xl:flex-row gap-3 xl:items-center xl:justify-between bg-white p-3 rounded-xl border border-[#D1EDE0] shadow-sm transition-all duration-300 hover:shadow-[0_0_15px_rgba(27,94,60,0.25)] hover:border-[#1B5E3C]">
        
        <div className="flex flex-wrap gap-3 flex-1">
          {/* Purchase Date Select */}
          <div className="w-[160px] flex flex-col gap-1">
            <label className="text-[10px] uppercase tracking-wider text-gray-400 font-medium ml-1">Purchase date</label>
            <Select value={filters.dateRange} onValueChange={(v) => updateFilter("dateRange", v)}>
              <SelectTrigger className="h-9 bg-[#F8FAFA] border-[#D1EDE0] text-sm focus:ring-[#4CAF80] transition-colors hover:border-[#1B5E3C]">
                <SelectValue placeholder="Period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30d">Last 30 Days</SelectItem>
                <SelectItem value="60d">Last 60 Days</SelectItem>
                <SelectItem value="90d">Last 90 Days</SelectItem>
                <SelectItem value="6m">Last 6 Months</SelectItem>
                <SelectItem value="1y">Last 1 Year</SelectItem>
                <SelectItem value="Custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Country of Origin Select */}
          <div className="w-[160px] flex flex-col gap-1">
             <label className="text-[10px] uppercase tracking-wider text-gray-400 font-medium ml-1">Origin</label>
             <Select value={filters.country} onValueChange={(v) => updateFilter("country", v)}>
              <SelectTrigger className="h-9 bg-[#F8FAFA] border-[#D1EDE0] text-sm focus:ring-[#4CAF80] transition-colors hover:border-[#1B5E3C]">
                <SelectValue placeholder="Origin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Origins</SelectItem>
                {options.countries.map((country) => (
                  <SelectItem key={country} value={country}>
                    {country}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Product Select */}
          <div className="w-[220px] flex flex-col gap-1">
             <label className="text-[10px] uppercase tracking-wider text-gray-400 font-medium ml-1">Product</label>
             <Select value={filters.product} onValueChange={(v) => updateFilter("product", v)}>
              <SelectTrigger className="h-9 bg-[#F8FAFA] border-[#D1EDE0] text-sm focus:ring-[#4CAF80] transition-colors hover:border-[#1B5E3C]">
                <SelectValue placeholder="Product" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Products</SelectItem>
                {options.products.map((product) => (
                  <SelectItem key={product} value={product}>
                    {product}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Group Select */}
          <div className="w-[150px] flex flex-col gap-1">
             <label className="text-[10px] uppercase tracking-wider text-gray-400 font-medium ml-1">Group</label>
             <Select value={filters.group} onValueChange={(v) => updateFilter("group", v)}>
              <SelectTrigger className="h-9 bg-[#F8FAFA] border-[#D1EDE0] text-sm focus:ring-[#4CAF80] transition-colors hover:border-[#1B5E3C]">
                <SelectValue placeholder="Group" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Groups</SelectItem>
                {options.groups.map((inventoryGroup) => (
                  <SelectItem key={inventoryGroup} value={inventoryGroup}>
                    {inventoryGroup}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-2 xl:mt-0 xl:border-l xl:border-[#D1EDE0] xl:pl-3">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => updateFilter("isDetailedView", !filters.isDetailedView)}
            className="h-9 text-[#0A2E1E] border-[#D1EDE0] hover:bg-[#E8F5EE] hover:text-[#1B5E3C]"
          >
            {filters.isDetailedView ? (
              <><List size={16} className="mr-2" /> Resumen</>
            ) : (
              <><LayoutList size={16} className="mr-2" /> Detalles</>
            )}
          </Button>

          <Button 
            variant="ghost" 
            size="sm"
            onClick={resetFilters}
            className="h-9 font-medium text-gray-500 hover:text-[#FF4757] hover:bg-red-50"
            title="Reset Filters"
          >
            <RotateCcw size={16} className="mr-1" />
            Restablecer
          </Button>
        </div>

      </div>
    </div>
  );
}
