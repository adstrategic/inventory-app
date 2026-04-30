"use client";

import React, { useState, useMemo } from "react";
import { InventoryItem } from "./types";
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
import { format, parseISO } from "date-fns";
import {
  Search,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface InventoryTableProps {
  data: InventoryItem[];
  isDetailedView: boolean;
}

type SortConfig = {
  key: keyof InventoryItem;
  direction: "asc" | "desc";
} | null;

export function InventoryTable({ data, isDetailedView }: InventoryTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 15;

  // Filter & Sort Data
  const processedData = useMemo(() => {
    let result = [...data];

    // Search
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(
        (item) =>
          item.product.toLowerCase().includes(lowerSearch) ||
          item.code.toLowerCase().includes(lowerSearch) ||
          item.lot.toLowerCase().includes(lowerSearch),
      );
    }

    // Sort
    if (sortConfig !== null) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];

        if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, searchTerm, sortConfig]);

  // Pagination
  const totalPages = Math.ceil(processedData.length / rowsPerPage);
  const currentData = processedData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const requestSort = (key: keyof InventoryItem) => {
    let direction: "asc" | "desc" = "asc";
    if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === "asc"
    ) {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: keyof InventoryItem) => {
    if (!sortConfig || sortConfig.key !== key)
      return (
        <ChevronDown
          size={14}
          className="ml-1 inline text-[#9CA3AF] opacity-50"
        />
      );
    return sortConfig.direction === "asc" ? (
      <ChevronUp size={14} className="ml-1 inline text-[#1B5E3C]" />
    ) : (
      <ChevronDown size={14} className="ml-1 inline text-[#1B5E3C]" />
    );
  };

  const getHeaderClass = (key: keyof InventoryItem) =>
    cn(
      "cursor-pointer transition-colors hover:text-[#0A2E1E]",
      sortConfig?.key === key
        ? "text-[#0A2E1E] font-semibold"
        : "text-gray-500 font-medium",
    );

  const renderBadge = (origin: string) => {
    switch (origin) {
      case "Colombia":
        return (
          <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border-emerald-200">
            🇨🇴 {origin}
          </Badge>
        );
      case "Mexico":
        return (
          <Badge className="bg-rose-100 text-rose-800 hover:bg-rose-200 border-rose-200">
            🇲🇽 {origin}
          </Badge>
        );
      case "USA":
        return (
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200">
            🇺🇸 {origin}
          </Badge>
        );
      default:
        return <Badge variant="outline">{origin}</Badge>;
    }
  };

  return (
    <div className="bg-white rounded-xl border border-[#D1EDE0] shadow-sm flex flex-col transition-all duration-300 hover:shadow-[0_0_15px_rgba(27,94,60,0.25)] hover:border-[#1B5E3C]">
      {/* Search Bar */}
      <div className="p-4 border-b border-[#D1EDE0] flex justify-between items-center bg-[#F8FAFA] rounded-t-xl">
        <div className="relative w-[300px]">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={16}
          />
          <Input
            placeholder="Search by product, code or lot..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1); // Reset page on search
            }}
            className="pl-9 bg-white border-[#D1EDE0] focus-visible:ring-[#4CAF80]"
          />
        </div>
        <div className="text-sm text-gray-500">
          Showing{" "}
          <span className="font-semibold text-[#0A2E1E]">
            {currentData.length}
          </span>{" "}
          of {processedData.length} items
        </div>
      </div>

      {/* Table */}
      <div className="overflow-auto max-h-[500px]">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-[#F8FAFA]">
            <TableRow className="border-[#D1EDE0] hover:bg-transparent">
              <TableHead className="w-[50px] text-center text-gray-500 font-medium">
                #
              </TableHead>
              {isDetailedView && (
                <TableHead
                  className={getHeaderClass("code")}
                  onClick={() => requestSort("code")}
                >
                  Code {getSortIcon("code")}
                </TableHead>
              )}
              <TableHead
                className={getHeaderClass("product")}
                onClick={() => requestSort("product")}
              >
                Product {getSortIcon("product")}
              </TableHead>
              {isDetailedView && (
                <TableHead
                  className={getHeaderClass("group")}
                  onClick={() => requestSort("group")}
                >
                  Group {getSortIcon("group")}
                </TableHead>
              )}
              {isDetailedView && (
                <TableHead
                  className={getHeaderClass("lot")}
                  onClick={() => requestSort("lot")}
                >
                  Lot {getSortIcon("lot")}
                </TableHead>
              )}
              <TableHead
                className={getHeaderClass("purchaseDate")}
                onClick={() => requestSort("purchaseDate")}
              >
                Purchase Date {getSortIcon("purchaseDate")}
              </TableHead>
              <TableHead
                className={getHeaderClass("countryOfOrigin")}
                onClick={() => requestSort("countryOfOrigin")}
              >
                Origin {getSortIcon("countryOfOrigin")}
              </TableHead>
              {isDetailedView && (
                <TableHead
                  className={cn("text-right", getHeaderClass("inputs"))}
                  onClick={() => requestSort("inputs")}
                >
                  Inputs {getSortIcon("inputs")}
                </TableHead>
              )}
              {isDetailedView && (
                <TableHead
                  className={cn("text-right", getHeaderClass("outputs"))}
                  onClick={() => requestSort("outputs")}
                >
                  Outputs {getSortIcon("outputs")}
                </TableHead>
              )}
              <TableHead
                className={cn("text-right", getHeaderClass("stock"))}
                onClick={() => requestSort("stock")}
              >
                Stock {getSortIcon("stock")}
              </TableHead>
              <TableHead
                className={cn("text-right", getHeaderClass("unitCostUSD"))}
                onClick={() => requestSort("unitCostUSD")}
              >
                Unit Cost {getSortIcon("unitCostUSD")}
              </TableHead>
              <TableHead
                className={cn("text-right", getHeaderClass("totalValueUSD"))}
                onClick={() => requestSort("totalValueUSD")}
              >
                Total Value {getSortIcon("totalValueUSD")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={isDetailedView ? 12 : 7}
                  className="text-center h-32 text-gray-500"
                >
                  No records found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              currentData.map((item, index) => {
                const isLowStock = item.stock < item.minStock;
                return (
                  <TableRow
                    key={item.id}
                    className={cn(
                      "border-[#D1EDE0] transition-colors cursor-default hover:bg-green-50",
                      isLowStock && "bg-red-50/50 hover:bg-red-50",
                    )}
                  >
                    <TableCell className="text-center text-xs text-gray-400 font-mono">
                      {(currentPage - 1) * rowsPerPage + index + 1}
                    </TableCell>
                    {isDetailedView && (
                      <TableCell className="font-mono text-xs text-gray-500">
                        {item.code}
                      </TableCell>
                    )}
                    <TableCell className="font-medium text-[#0A2E1E]">
                      {item.product}
                      {isLowStock && (
                        <Badge className="ml-2 bg-[#FF4757] hover:bg-[#FF4757] text-white inline-flex h-5 px-1.5 align-middle gap-1 items-center font-normal uppercase text-[10px]">
                          <AlertTriangle size={10} /> Low Stock
                        </Badge>
                      )}
                    </TableCell>
                    {isDetailedView && (
                      <TableCell className="text-sm text-gray-500">
                        {item.group}
                      </TableCell>
                    )}
                    {isDetailedView && (
                      <TableCell className="font-mono text-xs text-gray-500">
                        {item.lot}
                      </TableCell>
                    )}
                    <TableCell className="text-sm">
                      {format(parseISO(item.purchaseDate), "MMM dd, yyyy")}
                    </TableCell>
                    <TableCell>{renderBadge(item.countryOfOrigin)}</TableCell>

                    {isDetailedView && (
                      <TableCell className="text-right font-mono text-xs text-gray-500">
                        {item.inputs.toLocaleString()}
                      </TableCell>
                    )}
                    {isDetailedView && (
                      <TableCell className="text-right font-mono text-xs text-gray-500">
                        {item.outputs.toLocaleString()}
                      </TableCell>
                    )}

                    <TableCell
                      className={cn(
                        "text-right font-mono font-medium",
                        isLowStock ? "text-[#FF4757]" : "text-[#1B5E3C]",
                      )}
                    >
                      {item.stock.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm text-gray-500">
                      ${item.unitCostUSD.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-[#0A2E1E]">
                      $
                      {item.totalValueUSD.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="p-3 border-t border-[#D1EDE0] flex items-center justify-between bg-white rounded-b-xl">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="h-8 border-[#D1EDE0] text-gray-500 font-medium"
          >
            <ChevronLeft size={16} className="mr-1" /> Previous
          </Button>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }).map((_, i) => (
              <Button
                key={i}
                variant={currentPage === i + 1 ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentPage(i + 1)}
                className={cn(
                  "h-8 w-8 p-0 border-[#D1EDE0]",
                  currentPage === i + 1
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
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            className="h-8 border-[#D1EDE0] text-gray-500 font-medium"
          >
            Next <ChevronRight size={16} className="ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}
