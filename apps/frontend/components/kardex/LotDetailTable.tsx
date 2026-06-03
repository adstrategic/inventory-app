"use client";

import React, { useState, useMemo } from "react";
import { KardexLot, KardexProduct } from "./kardexTypes";
import type { KardexTableServerPagination } from "./kardexTablePagination";
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type SortKey = "origen" | "lote" | "documento" | "productName" | "invIni" | "inputs" | "outputs" | "invEnd";

interface LotDetailProps {
  lots: KardexLot[];
  selectedProductData: KardexProduct | null;
  selectedLot: string | null;
  onSelectLot: (id: string | null) => void;
  serverPagination: KardexTableServerPagination;
  isFetching?: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export function LotDetailTable({
  lots,
  selectedProductData,
  selectedLot,
  onSelectLot,
  serverPagination,
  isFetching = false,
  searchQuery,
  onSearchChange,
}: LotDetailProps) {
  const { page, totalPages, totalItems, onPageChange } = serverPagination;
  const [sortKey, setSortKey] = useState<SortKey>("invEnd");
  const [sortAsc, setSortAsc] = useState(false);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const displayData = useMemo(() => {
    return [...lots].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortAsc
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });
  }, [lots, sortKey, sortAsc]);

  const SortIcon = ({ columnKey }: { columnKey: SortKey }) => (
    <div className="flex flex-col ml-1">
      <ChevronUp
        size={10}
        className={cn(
          "-mb-1 cursor-pointer",
          sortKey === columnKey && sortAsc
            ? "text-[#1B5E3C]"
            : "text-gray-400 hover:text-gray-600",
        )}
        onClick={(e) => { e.stopPropagation(); setSortKey(columnKey); setSortAsc(true); }}
      />
      <ChevronDown
        size={10}
        className={cn(
          "cursor-pointer",
          sortKey === columnKey && !sortAsc
            ? "text-[#1B5E3C]"
            : "text-gray-400 hover:text-gray-600",
        )}
        onClick={(e) => { e.stopPropagation(); setSortKey(columnKey); setSortAsc(false); }}
      />
    </div>
  );

  return (
    <div className="bg-white border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl shadow-sm overflow-hidden flex flex-col transition-all duration-300">
      <div className="p-4 border-b border-[#D1EDE0] bg-[#F8FAFA] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="bg-[#0A2E1E] text-white text-[12px] font-medium px-3 py-1 rounded">
            {selectedProductData?.name ?? "All Products"}
          </div>
          <span className="text-[13px] text-gray-600 font-medium">
            Lot breakdown
          </span>
        </div>
        <div className="relative w-full sm:w-[260px]">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search by lot or document #..."
            className="pl-8 pr-3 py-1.5 text-[12px] border border-[#D1EDE0] bg-white rounded-md focus:outline-none focus:ring-1 focus:ring-[#4CAF80] w-full"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      <div className="overflow-x-auto relative">
        {isFetching && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/60">
            <p className="text-xs text-gray-500 font-medium">Loading...</p>
          </div>
        )}
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead className="sticky top-0 z-10 bg-[#F8FAFA] border-b border-[#D1EDE0]">
            <tr>
              <th
                className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("origen")}
              >
                <div className="flex items-center">
                  Origin <SortIcon columnKey="origen" />
                </div>
              </th>
              <th
                className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("lote")}
              >
                <div className="flex items-center">
                  Lot <SortIcon columnKey="lote" />
                </div>
              </th>
              <th
                className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("documento")}
              >
                <div className="flex items-center">
                  Document # <SortIcon columnKey="documento" />
                </div>
              </th>
              <th
                className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("productName")}
              >
                <div className="flex items-center">
                  Product <SortIcon columnKey="productName" />
                </div>
              </th>
              <th
                className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("invIni")}
              >
                <div className="flex items-center justify-end">
                  Inv.Ini. <SortIcon columnKey="invIni" />
                </div>
              </th>
              <th
                className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("inputs")}
              >
                <div className="flex items-center justify-end">
                  Inputs <SortIcon columnKey="inputs" />
                </div>
              </th>
              <th
                className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("outputs")}
              >
                <div className="flex items-center justify-end">
                  Outputs <SortIcon columnKey="outputs" />
                </div>
              </th>
              <th
                className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("invEnd")}
              >
                <div className="flex items-center justify-end">
                  Inv.End. <SortIcon columnKey="invEnd" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {displayData.map((lot) => {
              const isSelected = selectedLot === lot.id;
              const isClosed = lot.invEnd === 0;

              return (
                <tr
                  key={lot.id}
                  onClick={() => onSelectLot(isSelected ? null : lot.id)}
                  className={cn(
                    "border-b border-[#D1EDE0] hover:bg-[#F0FBF5] transition-colors cursor-pointer",
                    isSelected
                      ? "bg-[#EBF5F0] border-l-[4px] border-l-[#1B5E3C]"
                      : "border-l-[4px] border-l-transparent",
                  )}
                >
                  <td className="py-2.5 px-4">
                    <span className="bg-gray-100 text-gray-700 font-mono text-[12px] px-2 py-0.5 rounded">
                      {lot.origen}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-mono text-[12px] font-bold text-[#1B5E3C]">
                    {lot.lote}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-[12px] text-gray-700">
                    {lot.documento}
                  </td>
                  <td className="py-2.5 px-4 text-[12px] text-[#0A2E1E]">
                    {lot.productName}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-[12px] text-gray-700">
                    {lot.invIni.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-[12px] text-gray-700">
                    {lot.inputs.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-[12px] text-gray-700">
                    {lot.outputs.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {isClosed && (
                        <span className="bg-gray-200 text-gray-500 text-[10px] px-1.5 py-0.5 rounded font-bold tracking-wider">
                          CLOSED
                        </span>
                      )}
                      <span
                        className={cn(
                          "font-mono text-[12px]",
                          isClosed
                            ? "text-gray-400"
                            : "text-[#0A2E1E] font-bold",
                        )}
                      >
                        {lot.invEnd.toLocaleString()}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
            {displayData.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="py-6 text-center text-sm text-gray-400"
                >
                  No lots found for this product.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between p-2 border-t border-[#D1EDE0] bg-white">
          <div className="text-[12px] text-gray-500 px-2">
            Page {page} of {totalPages} ({totalItems} lots)
          </div>
          <div className="flex gap-2 pr-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page === 1 || isFetching}
              className="h-7 w-7 p-0 border-[#D1EDE0]"
            >
              <ChevronLeft size={14} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              disabled={page === totalPages || isFetching}
              className="h-7 w-7 p-0 border-[#D1EDE0]"
            >
              <ChevronRight size={14} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
