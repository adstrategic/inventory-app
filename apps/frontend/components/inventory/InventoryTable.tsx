"use client";

import React from "react";
import { InventoryKardexSummaryRow, InventoryKardexTableTotals } from "./types";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, AlertTriangle, ChevronLeft, ChevronRight } from "lucide-react";

export interface InventoryTableServerPagination {
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

interface InventoryTableProps {
  data: InventoryKardexSummaryRow[];
  serverPagination: InventoryTableServerPagination;
  footerTotals?: InventoryKardexTableTotals;
  searchTerm?: string;
  onSearchTermChange?: (term: string) => void;
}

const formatUsd = (value: number) =>
  `$${value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export function InventoryTable({
  data,
  serverPagination,
  footerTotals,
  searchTerm = "",
  onSearchTermChange,
}: InventoryTableProps) {
  const { page, pageSize, totalPages, totalItems, onPageChange } =
    serverPagination;

  const showFooterRow = Boolean(footerTotals && totalItems > 0);

  return (
    <div className="bg-white rounded-xl border border-[#D1EDE0] shadow-sm flex flex-col transition-all duration-300 hover:shadow-[0_0_15px_rgba(27,94,60,0.25)] hover:border-[#1B5E3C]">
      <div className="p-4 border-b border-[#D1EDE0] flex justify-between items-center bg-[#F8FAFA] rounded-t-xl">
        <div className="relative w-[300px]">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={16}
          />
          <Input
            placeholder="Search by product, code or group..."
            value={searchTerm}
            onChange={(e) => onSearchTermChange?.(e.target.value)}
            className="pl-9 bg-white border-[#D1EDE0] focus-visible:ring-[#4CAF80]"
          />
        </div>
        <div className="text-sm text-gray-500">
          Showing{" "}
          <span className="font-semibold text-[#0A2E1E]">{data.length}</span> of{" "}
          {totalItems} products
          {totalPages > 1 ? ` (page ${page} of ${totalPages})` : null}
        </div>
      </div>

      <div className="overflow-auto max-h-[500px]">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-[#F8FAFA]">
            <TableRow className="border-[#D1EDE0] hover:bg-transparent">
              <TableHead className="w-[50px] text-center text-gray-500 font-medium">
                #
              </TableHead>
              <TableHead className="text-gray-500 font-medium">
                Product
              </TableHead>
              <TableHead className="text-right text-gray-500 font-medium">
                Stock
              </TableHead>
              <TableHead className="text-right text-gray-500 font-medium">
                Avg unit cost
              </TableHead>
              <TableHead className="text-right text-gray-500 font-medium">
                Total value avg cost
              </TableHead>
              <TableHead className="text-right text-gray-500 font-medium">
                Last unit cost
              </TableHead>
              <TableHead className="text-right text-gray-500 font-medium">
                Total value last cost
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center h-32 text-gray-500"
                >
                  No records found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              data.map((item, index) => {
                const isLowStock = item.invEnd < item.minStock;
                return (
                  <TableRow
                    key={item.id}
                    className={cn(
                      "border-[#D1EDE0] transition-colors cursor-default hover:bg-green-50",
                      isLowStock && "bg-red-50/50 hover:bg-red-50",
                    )}
                  >
                    <TableCell className="text-center text-xs text-gray-400 font-mono">
                      {(page - 1) * pageSize + index + 1}
                    </TableCell>
                    <TableCell className="font-medium text-[#0A2E1E]">
                      <div className="flex flex-col">
                        <span className="flex items-center gap-2">
                          {item.product}
                          {isLowStock && (
                            <Badge className="bg-[#FF4757] hover:bg-[#FF4757] text-white inline-flex h-5 px-1.5 align-middle gap-1 items-center font-normal uppercase text-[10px]">
                              <AlertTriangle size={10} /> Low Stock
                            </Badge>
                          )}
                        </span>
                        <span className="text-[10px] text-gray-500 font-normal font-mono">
                          {item.code} • {item.group}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-right font-mono font-medium",
                        isLowStock ? "text-[#FF4757]" : "text-[#1B5E3C]",
                      )}
                    >
                      {item.invEnd.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm text-gray-500">
                      {formatUsd(item.avgCost)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-[#0A2E1E]">
                      {formatUsd(item.totalValueAvgCost)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm text-gray-500">
                      {formatUsd(item.lastCost)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-[#0A2E1E]">
                      {formatUsd(item.totalValueLastCost)}
                    </TableCell>
                  </TableRow>
                );
              })
            )}

            {showFooterRow && (
              <TableRow className="bg-[#EAF3DE] border-t-2 border-[#D1EDE0] font-bold hover:bg-[#EAF3DE]">
                <TableCell
                  colSpan={2}
                  className="text-right text-xs uppercase tracking-wider text-[#0A2E1E]"
                >
                  Total
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-[#0A2E1E]">
                  {footerTotals!.invEnd.toLocaleString()}
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-gray-500">
                  —
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-[#0A2E1E]">
                  {formatUsd(footerTotals!.totalValueAvgCost)}
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-gray-500">
                  —
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-[#0A2E1E]">
                  {formatUsd(footerTotals!.totalValueLastCost)}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="p-3 border-t border-[#D1EDE0] flex items-center justify-between bg-white rounded-b-xl">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(Math.max(page - 1, 1))}
            disabled={page === 1}
            className="h-8 border-[#D1EDE0] text-gray-500 font-medium"
          >
            <ChevronLeft size={16} className="mr-1" /> Previous
          </Button>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }).map((_, i) => (
              <Button
                key={i}
                variant={page === i + 1 ? "default" : "outline"}
                size="sm"
                onClick={() => onPageChange(i + 1)}
                className={cn(
                  "h-8 w-8 p-0 border-[#D1EDE0]",
                  page === i + 1
                    ? "bg-[#1B5E3C] hover:bg-[#0A2E1E] text-white"
                    : "text-gray-500 font-medium hover:text-gray-900",
                )}
              >
                {i + 1}
              </Button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(Math.min(page + 1, totalPages))}
            disabled={page === totalPages}
            className="h-8 border-[#D1EDE0] text-gray-500 font-medium"
          >
            Next <ChevronRight size={16} className="ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}
