"use client";

import React, { useState } from "react";
import { KardexProduct } from "./kardexTypes";
import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ProductSummaryProps {
  products: KardexProduct[];
  selectedProduct: string | null;
  onSelectProduct: (id: string | null) => void;
}

type SortKey =
  | "name"
  | "invIni"
  | "inputs"
  | "outputs"
  | "invEnd"
  | "stockValue";

export function ProductSummaryTable({
  products,
  selectedProduct,
  onSelectProduct,
}: ProductSummaryProps) {
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const sortedProducts = [...products].sort((a, b) => {
    let aVal = a[sortKey];
    let bVal = b[sortKey];
    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    return sortAsc
      ? (aVal as number) - (bVal as number)
      : (bVal as number) - (aVal as number);
  });

  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage) || 1;
  const paginatedData = sortedProducts.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage,
  );

  // Totals
  const totals = products.reduce(
    (acc, p) => ({
      invIni: acc.invIni + p.invIni,
      inputs: acc.inputs + p.inputs,
      inputsUSD: acc.inputsUSD + p.inputsUSD,
      outputs: acc.outputs + p.outputs,
      outputsUSD: acc.outputsUSD + p.outputsUSD,
      invEnd: acc.invEnd + p.invEnd,
      stockValue: acc.stockValue + p.stockValue,
    }),
    {
      invIni: 0,
      inputs: 0,
      inputsUSD: 0,
      outputs: 0,
      outputsUSD: 0,
      invEnd: 0,
      stockValue: 0,
    },
  );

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
        onClick={(e) => {
          e.stopPropagation();
          setSortKey(columnKey);
          setSortAsc(true);
        }}
      />
      <ChevronDown
        size={10}
        className={cn(
          "cursor-pointer",
          sortKey === columnKey && !sortAsc
            ? "text-[#1B5E3C]"
            : "text-gray-400 hover:text-gray-600",
        )}
        onClick={(e) => {
          e.stopPropagation();
          setSortKey(columnKey);
          setSortAsc(false);
        }}
      />
    </div>
  );

  return (
    <div className="bg-white border border-[#D1EDE0] rounded-xl shadow-sm overflow-hidden flex flex-col">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead className="sticky top-0 z-10 bg-[#F8FAFA] border-b-2 border-[#D1EDE0]">
            <tr>
              <th className="py-3 px-4 w-[40px] text-[12px] text-gray-500 font-medium">
                #
              </th>
              <th
                className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("name")}
              >
                <div className="flex items-center">
                  Product <SortIcon columnKey="name" />
                </div>
              </th>
              <th
                className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("invIni")}
              >
                <div className="flex items-center justify-end">
                  Inv.Ini <SortIcon columnKey="invIni" />
                </div>
              </th>
              <th
                className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("inputs")}
              >
                <div className="flex items-center justify-end">
                  Inputs <SortIcon columnKey="inputs" />
                </div>
              </th>
              <th className="py-3 px-4 font-semibold text-[#4CAF80] text-[11px] uppercase tracking-wider text-right">
                $Inputs
              </th>
              <th
                className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("outputs")}
              >
                <div className="flex items-center justify-end">
                  Outputs <SortIcon columnKey="outputs" />
                </div>
              </th>
              <th className="py-3 px-4 font-semibold text-[#FF4757] text-[11px] uppercase tracking-wider text-right">
                $Outputs
              </th>
              <th
                className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("invEnd")}
              >
                <div className="flex items-center justify-end">
                  Inv.End <SortIcon columnKey="invEnd" />
                </div>
              </th>
              <th className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right">
                Avg Cost
              </th>
              <th
                className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("stockValue")}
              >
                <div className="flex items-center justify-end">
                  Stock Value <SortIcon columnKey="stockValue" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((p, idx) => {
              const isSelected = selectedProduct === p.id;
              const isLowStock = p.invEnd < p.minStock;
              return (
                <tr
                  key={p.id}
                  onClick={() => onSelectProduct(isSelected ? null : p.id)}
                  className={cn(
                    "border-b border-[#D1EDE0] hover:bg-[#F0FBF5] transition-colors cursor-pointer group",
                    isSelected
                      ? "bg-[#EBF5F0] border-l-[4px] border-l-[#1B5E3C]"
                      : "border-l-[4px] border-l-transparent",
                  )}
                >
                  <td className="py-3 px-4 text-[12px] text-gray-500">
                    {(page - 1) * itemsPerPage + idx + 1}
                  </td>
                  <td className="py-3 px-4 text-[13px] font-medium text-[#0A2E1E]">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span>{p.name}</span>
                        <span className="text-[10px] text-gray-500 font-normal">
                          {p.code} • {p.group}
                        </span>
                      </div>
                      {isSelected && (
                        <div
                          className="w-6 h-6 rounded-full hover:bg-[#D1EDE0] flex items-center justify-center text-gray-500 cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectProduct(null);
                          }}
                        >
                          <X size={14} />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[12px] text-gray-700">
                    {p.invIni.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[12px] text-gray-700">
                    {p.inputs.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[12px] text-[#4CAF80]">
                    $
                    {p.inputsUSD.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[12px] text-gray-700">
                    {p.outputs.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[12px] text-[#FF4757]">
                    $
                    {p.outputsUSD.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {isLowStock && (
                        <span className="bg-[#FF4757] text-white text-[10px] px-1.5 py-0.5 rounded font-bold tracking-wider">
                          LOW
                        </span>
                      )}
                      <span
                        className={cn(
                          "font-mono text-[12px]",
                          isLowStock
                            ? "text-[#FF4757] font-bold"
                            : "text-gray-700",
                        )}
                      >
                        {p.invEnd.toLocaleString()}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[12px] text-gray-700">
                    $
                    {(p.avgCost ?? 0).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[12px] font-bold text-[#0A2E1E]">
                    $
                    {p.stockValue.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              );
            })}

            {/* Totals Row */}
            <tr className="bg-[#EAF3DE] border-t-2 border-[#D1EDE0] font-bold">
              <td
                colSpan={2}
                className="py-3 px-4 text-[12px] text-[#0A2E1E] text-right uppercase tracking-wider"
              >
                Total
              </td>
              <td className="py-3 px-4 text-right font-mono text-[12px] text-[#0A2E1E]">
                {totals.invIni.toLocaleString()}
              </td>
              <td className="py-3 px-4 text-right font-mono text-[12px] text-[#0A2E1E]">
                {totals.inputs.toLocaleString()}
              </td>
              <td className="py-3 px-4 text-right font-mono text-[12px] text-[#4CAF80]">
                $
                {totals.inputsUSD.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </td>
              <td className="py-3 px-4 text-right font-mono text-[12px] text-[#0A2E1E]">
                {totals.outputs.toLocaleString()}
              </td>
              <td className="py-3 px-4 text-right font-mono text-[12px] text-[#FF4757]">
                $
                {totals.outputsUSD.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </td>
              <td className="py-3 px-4 text-right font-mono text-[12px] text-[#0A2E1E]">
                {totals.invEnd.toLocaleString()}
              </td>
              <td className="py-3 px-4 text-right font-mono text-[12px] text-gray-500">
                —
              </td>
              <td className="py-3 px-4 text-right font-mono text-[12px] text-[#0A2E1E]">
                $
                {totals.stockValue.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between p-3 border-t border-[#D1EDE0] bg-white">
          <div className="text-[12px] text-gray-500 px-2">
            {page} - {totalPages} / {totalPages}
          </div>
          <div className="flex gap-2 pr-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="h-8 w-8 p-0 border-[#D1EDE0]"
            >
              <ChevronLeft size={14} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="h-8 w-8 p-0 border-[#D1EDE0]"
            >
              <ChevronRight size={14} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
