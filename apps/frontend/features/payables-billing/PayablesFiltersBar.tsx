import React from "react";
import { PayablesFilterState } from "./payablesTypes";
import { Search, Calendar } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PayablesFiltersBarProps {
  filters: PayablesFilterState;
  setFilters: React.Dispatch<React.SetStateAction<PayablesFilterState>>;
  uniqueSuppliers: string[];
}

export function PayablesFiltersBar({
  filters,
  setFilters,
  uniqueSuppliers,
}: PayablesFiltersBarProps) {
  const updateFilter = (key: keyof PayablesFilterState, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="flex flex-col gap-3 bg-white border border-[#D1EDE0] border-b-0 rounded-t-xl p-4">
      {/* Row 1: Search & Combos */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search by invoice #, supplier invoice #, or supplier..."
            className="pl-9 pr-4 py-2 text-sm border border-[#D1EDE0] bg-[#F8FAFA] rounded-md focus:outline-none focus:ring-1 focus:ring-[#4CAF80] w-full transition-colors hover:border-[#1B5E3C]"
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
          />
        </div>

        <Select
          value={filters.status}
          onValueChange={(val) => updateFilter("status", val)}
        >
          <SelectTrigger className="w-[140px] bg-[#F8FAFA] border-[#D1EDE0] h-9 focus:ring-[#4CAF80]">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Status</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="overdue">Overdue</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.supplier}
          onValueChange={(val) => updateFilter("supplier", val)}
        >
          <SelectTrigger className="w-[200px] bg-[#F8FAFA] border-[#D1EDE0] h-9 focus:ring-[#4CAF80]">
            <SelectValue placeholder="All Suppliers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Suppliers</SelectItem>
            {uniqueSuppliers.map((supplier) => (
              <SelectItem key={supplier} value={supplier}>
                {supplier}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* MAIN = goods invoiced via package lists, SECONDARY = service invoices. */}
        <Select
          value={filters.purchaseOrderType}
          onValueChange={(val) => updateFilter("purchaseOrderType", val)}
        >
          <SelectTrigger className="w-[150px] bg-[#F8FAFA] border-[#D1EDE0] h-9 focus:ring-[#4CAF80]">
            <SelectValue placeholder="All PO Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All PO Types</SelectItem>
            <SelectItem value="MAIN">Main</SelectItem>
            <SelectItem value="SECONDARY">Secondary</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Row 2: Date Pickers */}
      <div className="flex items-center gap-3">
        <div className="flex items-center text-[13px] text-gray-600 bg-[#F8FAFA] border border-[#D1EDE0] rounded-md px-3 h-9">
          <Calendar size={14} className="mr-2 text-gray-500" />
          <span>Date Range:</span>
        </div>
        <input
          type="date"
          className="text-sm border border-[#D1EDE0] bg-[#F8FAFA] rounded-md px-3 h-9 focus:outline-none focus:ring-1 focus:ring-[#4CAF80] text-gray-600"
          value={filters.dateFrom}
          onChange={(e) => updateFilter("dateFrom", e.target.value)}
        />
        <span className="text-gray-400">to</span>
        <input
          type="date"
          className="text-sm border border-[#D1EDE0] bg-[#F8FAFA] rounded-md px-3 h-9 focus:outline-none focus:ring-1 focus:ring-[#4CAF80] text-gray-600"
          value={filters.dateTo}
          onChange={(e) => updateFilter("dateTo", e.target.value)}
        />

        {/* Active Range Chip */}
        {(filters.dateFrom || filters.dateTo) && (
          <div className="ml-2 bg-[#EBF5F0] text-[#1B5E3C] px-3 py-1 rounded-full text-xs font-semibold border border-[#D1EDE0]">
            {filters.dateFrom || "Any"} - {filters.dateTo || "Any"}
          </div>
        )}
      </div>
    </div>
  );
}
