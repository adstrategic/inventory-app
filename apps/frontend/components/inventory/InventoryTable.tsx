"use client";

import React, { useState, useMemo } from "react";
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
import {
  Search,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export interface InventoryTableServerPagination {
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

interface InventoryTableProps {
  data: InventoryKardexSummaryRow[];
  serverPagination?: InventoryTableServerPagination;
  /** Full-dataset footer totals from API (not current page). */
  footerTotals?: InventoryKardexTableTotals;
  /** Controlled search when using server pagination */
  searchTerm?: string;
  onSearchTermChange?: (term: string) => void;
}

type SortKey = keyof Pick<
  InventoryKardexSummaryRow,
  | "product"
  | "code"
  | "invEnd"
  | "avgCost"
  | "lastCost"
  | "totalValueAvgCost"
  | "totalValueLastCost"
>;

type SortConfig = {
  key: SortKey;
  direction: "asc" | "desc";
} | null;

const formatUsd = (value: number) =>
  `$${value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const CLIENT_PAGE_SIZE = 15;

export function InventoryTable({
  data,
  serverPagination,
  footerTotals,
  searchTerm: controlledSearchTerm = "",
  onSearchTermChange,
}: InventoryTableProps) {
  const [localSearchTerm, setLocalSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);
  const [clientPage, setClientPage] = useState(1);

  const isServerMode = Boolean(serverPagination);
  const searchTerm = isServerMode ? controlledSearchTerm : localSearchTerm;
  const rowsPerPage = serverPagination?.pageSize ?? CLIENT_PAGE_SIZE;

  const handleSearchChange = (value: string) => {
    if (isServerMode && onSearchTermChange) {
      onSearchTermChange(value);
    } else {
      setLocalSearchTerm(value);
      setClientPage(1);
    }
  };

  const processedData = useMemo(() => {
    let result = [...data];

    if (!isServerMode && searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(
        (item) =>
          item.product.toLowerCase().includes(lowerSearch) ||
          item.code.toLowerCase().includes(lowerSearch) ||
          item.group.toLowerCase().includes(lowerSearch),
      );
    }

    if (!isServerMode && sortConfig !== null) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];

        if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, searchTerm, sortConfig, isServerMode]);

  const clientTotals = useMemo(
    () =>
      processedData.reduce(
        (acc, row) => ({
          invEnd: acc.invEnd + row.invEnd,
          totalValueAvgCost: acc.totalValueAvgCost + row.totalValueAvgCost,
          totalValueLastCost: acc.totalValueLastCost + row.totalValueLastCost,
        }),
        { invEnd: 0, totalValueAvgCost: 0, totalValueLastCost: 0 },
      ),
    [processedData],
  );

  const displayTotals =
    isServerMode && footerTotals ? footerTotals : clientTotals;

  const clientTotalPages = Math.ceil(processedData.length / rowsPerPage) || 1;
  const totalPages = serverPagination?.totalPages ?? clientTotalPages;
  const activePage = serverPagination?.page ?? clientPage;
  const totalItems = serverPagination?.totalItems ?? processedData.length;

  const showFooterRow = isServerMode
    ? Boolean(footerTotals && totalItems > 0)
    : processedData.length > 0;
  const currentData = serverPagination
    ? processedData
    : processedData.slice(
        (clientPage - 1) * rowsPerPage,
        clientPage * rowsPerPage,
      );

  const requestSort = (key: SortKey) => {
    if (isServerMode) return;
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

  const getSortIcon = (key: SortKey) => {
    if (isServerMode) return null;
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

  const getHeaderClass = (key: SortKey) =>
    cn(
      !isServerMode && "cursor-pointer transition-colors hover:text-[#0A2E1E]",
      sortConfig?.key === key && !isServerMode
        ? "text-[#0A2E1E] font-semibold"
        : "text-gray-500 font-medium",
    );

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
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9 bg-white border-[#D1EDE0] focus-visible:ring-[#4CAF80]"
          />
        </div>
        <div className="text-sm text-gray-500">
          Showing{" "}
          <span className="font-semibold text-[#0A2E1E]">
            {currentData.length}
          </span>{" "}
          of {totalItems} products
          {serverPagination && totalPages > 1
            ? ` (page ${activePage} of ${totalPages})`
            : null}
        </div>
      </div>

      <div className="overflow-auto max-h-[500px]">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-[#F8FAFA]">
            <TableRow className="border-[#D1EDE0] hover:bg-transparent">
              <TableHead className="w-[50px] text-center text-gray-500 font-medium">
                #
              </TableHead>
              <TableHead
                className={getHeaderClass("product")}
                onClick={
                  isServerMode ? undefined : () => requestSort("product")
                }
              >
                Product {getSortIcon("product")}
              </TableHead>
              <TableHead
                className={cn("text-right", getHeaderClass("invEnd"))}
                onClick={isServerMode ? undefined : () => requestSort("invEnd")}
              >
                Stock {getSortIcon("invEnd")}
              </TableHead>
              <TableHead
                className={cn("text-right", getHeaderClass("avgCost"))}
                onClick={
                  isServerMode ? undefined : () => requestSort("avgCost")
                }
              >
                Avg unit cost {getSortIcon("avgCost")}
              </TableHead>
              <TableHead
                className={cn("text-right", getHeaderClass("totalValueAvgCost"))}
                onClick={
                  isServerMode
                    ? undefined
                    : () => requestSort("totalValueAvgCost")
                }
              >
                Total value avg cost {getSortIcon("totalValueAvgCost")}
              </TableHead>
              <TableHead
                className={cn("text-right", getHeaderClass("lastCost"))}
                onClick={
                  isServerMode ? undefined : () => requestSort("lastCost")
                }
              >
                Last unit cost {getSortIcon("lastCost")}
              </TableHead>
              <TableHead
                className={cn(
                  "text-right",
                  getHeaderClass("totalValueLastCost"),
                )}
                onClick={
                  isServerMode
                    ? undefined
                    : () => requestSort("totalValueLastCost")
                }
              >
                Total value last cost {getSortIcon("totalValueLastCost")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center h-32 text-gray-500"
                >
                  No records found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              currentData.map((item, index) => {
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
                      {(activePage - 1) * rowsPerPage + index + 1}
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
                  {displayTotals.invEnd.toLocaleString()}
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-gray-500">
                  —
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-[#0A2E1E]">
                  {formatUsd(displayTotals.totalValueAvgCost)}
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-gray-500">
                  —
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-[#0A2E1E]">
                  {formatUsd(displayTotals.totalValueLastCost)}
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
            onClick={() => {
              const prev = Math.max(activePage - 1, 1);
              if (serverPagination) {
                serverPagination.onPageChange(prev);
              } else {
                setClientPage(prev);
              }
            }}
            disabled={activePage === 1}
            className="h-8 border-[#D1EDE0] text-gray-500 font-medium"
          >
            <ChevronLeft size={16} className="mr-1" /> Previous
          </Button>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }).map((_, i) => (
              <Button
                key={i}
                variant={activePage === i + 1 ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  const next = i + 1;
                  if (serverPagination) {
                    serverPagination.onPageChange(next);
                  } else {
                    setClientPage(next);
                  }
                }}
                className={cn(
                  "h-8 w-8 p-0 border-[#D1EDE0]",
                  activePage === i + 1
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
            onClick={() => {
              const next = Math.min(activePage + 1, totalPages);
              if (serverPagination) {
                serverPagination.onPageChange(next);
              } else {
                setClientPage(next);
              }
            }}
            disabled={activePage === totalPages}
            className="h-8 border-[#D1EDE0] text-gray-500 font-medium"
          >
            Next <ChevronRight size={16} className="ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}
