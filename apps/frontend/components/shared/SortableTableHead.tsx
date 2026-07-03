"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { TableHead } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type SortOrder = "asc" | "desc";

interface SortableTableHeadProps<T extends string> {
  label: string;
  columnKey: T;
  sortBy?: T;
  sortOrder: SortOrder;
  onSort: (key: T, order?: SortOrder) => void;
  className?: string;
}

export function SortableTableHead<T extends string>({
  label,
  columnKey,
  sortBy,
  sortOrder,
  onSort,
  className,
}: SortableTableHeadProps<T>) {
  const isActive = sortBy === columnKey;
  const isAsc = isActive && sortOrder === "asc";
  const isDesc = isActive && sortOrder === "desc";

  return (
    <TableHead
      className={cn("cursor-pointer select-none hover:bg-muted/50", className)}
      onClick={() => onSort(columnKey)}
    >
      <div className="flex items-center">
        {label}
        <div className="ml-1 flex flex-col">
          <ChevronUp
            size={10}
            className={cn(
              "-mb-1 cursor-pointer",
              isAsc
                ? "text-[#1B5E3C]"
                : "text-gray-400 hover:text-gray-600",
            )}
            onClick={(e) => {
              e.stopPropagation();
              onSort(columnKey, "asc");
            }}
          />
          <ChevronDown
            size={10}
            className={cn(
              "cursor-pointer",
              isDesc
                ? "text-[#1B5E3C]"
                : "text-gray-400 hover:text-gray-600",
            )}
            onClick={(e) => {
              e.stopPropagation();
              onSort(columnKey, "desc");
            }}
          />
        </div>
      </div>
    </TableHead>
  );
}
