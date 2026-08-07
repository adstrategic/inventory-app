"use client";

import React, { useMemo, useState } from "react";
import { KardexProduct, KardexProductTotals } from "./kardexTypes";
import type { KardexTableServerPagination } from "./kardexTablePagination";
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
  totals: KardexProductTotals;
  selectedProduct: string | null;
  onSelectProduct: (id: string | null, invcaruniId?: number | null) => void;
  serverPagination: KardexTableServerPagination;
  isFetching?: boolean;
}

type SortKey =
  | "name"
  | "country"
  | "invIni"
  | "inputs"
  | "outputs"
  | "invEnd"
  | "stockValue"
  | "totalValueLastCost";

const OUTPUTS_USD_COLOR = "text-[#2563EB]";

export function ProductSummaryTable({
  products,
  totals,
  selectedProduct,
  onSelectProduct,
  serverPagination,
  isFetching = false,
}: ProductSummaryProps) {
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortAsc, setSortAsc] = useState(true);
  const { page, totalPages, totalItems, onPageChange } = serverPagination;

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const displayData = useMemo(() => {
    const sorted = [...products].sort((a, b) => {
      let aVal = a[sortKey];
      let bVal = b[sortKey];
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortAsc
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number);
    });
    return sorted;
  }, [products, sortKey, sortAsc]);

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
      <div className="overflow-x-auto relative">
        {isFetching && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/60">
            <p className="text-xs text-gray-500 font-medium">Loading...</p>
          </div>
        )}
        <table className="w-full text-left border-collapse min-w-[1200px]">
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
                className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("country")}
              >
                <div className="flex items-center">
                  Origin <SortIcon columnKey="country" />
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
              <th
                className={cn(
                  "py-3 px-4 font-semibold text-[11px] uppercase tracking-wider text-right",
                  OUTPUTS_USD_COLOR,
                )}
              >
                $Outputs
              </th>
              {/* Price corrections from invoices that arrived after the
                  reception's period closed. Value only — no goods moved, which
                  is why this cannot live under $Inputs. */}
              <th
                className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right"
                title="Price differences on goods received in an earlier period, applied to this one"
              >
                Adjustments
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
              <th className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right">
                Last Cost
              </th>
              <th
                className="py-3 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("totalValueLastCost")}
              >
                <div className="flex items-center justify-end">
                  Stock Value (Last) <SortIcon columnKey="totalValueLastCost" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {displayData.map((p, idx) => {
              const isSelected = selectedProduct === p.id;
              const isLowStock = p.invEnd < p.minStock;
              return (
                <tr
                  key={p.id}
                  onClick={() =>
                    onSelectProduct(
                      isSelected ? null : p.id,
                      isSelected ? null : p.invcaruniId,
                    )
                  }
                  className={cn(
                    "border-b border-[#D1EDE0] hover:bg-[#F0FBF5] transition-colors cursor-pointer group",
                    isSelected
                      ? "bg-[#EBF5F0] border-l-[4px] border-l-[#1B5E3C]"
                      : "border-l-[4px] border-l-transparent",
                  )}
                >
                  <td className="py-3 px-4 text-[12px] text-gray-500">
                    {(page - 1) * 10 + idx + 1}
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
                  <td className="py-3 px-4 text-[12px] text-gray-700">
                    {p.country || "—"}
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
                  <td
                    className={cn(
                      "py-3 px-4 text-right font-mono text-[12px]",
                      OUTPUTS_USD_COLOR,
                    )}
                  >
                    $
                    {p.outputsUSD.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td
                    className={cn(
                      "py-3 px-4 text-right font-mono text-[12px]",
                      p.adjustmentsUSD === 0
                        ? "text-gray-400"
                        : p.adjustmentsUSD < 0
                          ? "text-[#FF4757]"
                          : "text-[#4CAF80]",
                    )}
                  >
                    {p.adjustmentsUSD === 0
                      ? "—"
                      : `${p.adjustmentsUSD < 0 ? "-" : "+"}$${Math.abs(
                          p.adjustmentsUSD,
                        ).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}`}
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
                  <td className="py-3 px-4 text-right font-mono text-[12px] text-gray-700">
                    $
                    {(p.lastCost ?? 0).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[12px] font-bold text-[#0A2E1E]">
                    $
                    {(p.totalValueLastCost ?? 0).toLocaleString(undefined, {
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
              <td className="py-3 px-4 text-[12px] text-gray-500">—</td>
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
              <td
                className={cn(
                  "py-3 px-4 text-right font-mono text-[12px]",
                  OUTPUTS_USD_COLOR,
                )}
              >
                $
                {totals.outputsUSD.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </td>
              <td
                className={cn(
                  "py-3 px-4 text-right font-mono text-[12px]",
                  totals.adjustmentsUSD === 0
                    ? "text-gray-500"
                    : totals.adjustmentsUSD < 0
                      ? "text-[#FF4757]"
                      : "text-[#4CAF80]",
                )}
              >
                {totals.adjustmentsUSD === 0
                  ? "—"
                  : `${totals.adjustmentsUSD < 0 ? "-" : "+"}$${Math.abs(
                      totals.adjustmentsUSD,
                    ).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`}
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
              <td className="py-3 px-4 text-right font-mono text-[12px] text-gray-500">
                —
              </td>
              <td className="py-3 px-4 text-right font-mono text-[12px] text-[#0A2E1E]">
                $
                {totals.totalValueLastCost.toLocaleString(undefined, {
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
            Page {page} of {totalPages} ({totalItems} products)
          </div>
          <div className="flex gap-2 pr-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page === 1 || isFetching}
              className="h-8 w-8 p-0 border-[#D1EDE0]"
            >
              <ChevronLeft size={14} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              disabled={page === totalPages || isFetching}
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
