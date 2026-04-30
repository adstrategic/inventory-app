"use client";

import React, { useState } from "react";
import { KardexTransaction } from "./kardexTypes";
import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  History,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface TransactionLogProps {
  transactions: KardexTransaction[];
  selectedProduct: string | null;
  selectedLot: string | null;
}

type SortKey = "date" | "lote" | "documentNumber" | "costPrice";

export function TransactionLogTable({
  transactions,
  selectedProduct,
  selectedLot,
}: TransactionLogProps) {
  const getTypeLabel = (transaction: KardexTransaction) =>
    transaction.typeLabel ?? (transaction.type === 1 ? "Entry" : "Exit");

  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortAsc, setSortAsc] = useState(false); // default desc for date
  const [searchQuery, setSearchQuery] = useState("");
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

  const filteredData = transactions.filter((t) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        (t.lote ?? "").toLowerCase().includes(q) ||
        (t.documentNumber ?? "").toLowerCase().includes(q) ||
        t.csmSppl.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const sortedData = [...filteredData].sort((a, b) => {
    let aVal = a[sortKey];
    let bVal = b[sortKey];

    // basic string sort or number sort, date needs simple parsing if strictly required,
    // but for mock "15 Jan 2025" a Date.parse works well enough for testing.
    if (sortKey === "date") {
      aVal = Date.parse(a.date);
      bVal = Date.parse(b.date);
    }

    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    return sortAsc
      ? (aVal as number) - (bVal as number)
      : (bVal as number) - (aVal as number);
  });

  const totalPages = Math.ceil(sortedData.length / itemsPerPage) || 1;
  const paginatedData = sortedData.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage,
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

  const getRowStyle = (transaction: KardexTransaction) => {
    if (transaction.isPendingCostZero) {
      return "bg-[#FFFBEB] border-l-[2px] border-l-[#EAB308]";
    }
    if (getTypeLabel(transaction) === "Exit") {
      return "bg-[#FFF5F5] border-l-[2px] border-l-[#F87171]";
    }
    return "bg-[#F0FBF5] border-l-[2px] border-l-[#4CAF80]";
  };

  return (
    <div className="bg-white border border-[#D1EDE0] rounded-xl shadow-sm overflow-hidden flex flex-col">
      {/* Header Toolbar */}
      <div className="p-4 border-b border-[#D1EDE0] bg-[#F8FAFA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <History size={18} className="text-[#0A2E1E]" />
          <h2 className="text-[14px] font-semibold text-[#0A2E1E]">
            Transaction Log{" "}
            {selectedLot
              ? `— Lote ${selectedLot}`
              : selectedProduct
                ? ""
                : "— All products"}
          </h2>
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto">
          <span className="text-[12px] text-gray-500 font-medium whitespace-nowrap hidden sm:inline">
            Showing {(page - 1) * itemsPerPage + 1}-
            {Math.min(page * itemsPerPage, sortedData.length)} of{" "}
            {sortedData.length}
          </span>
          <div className="relative flex-1 sm:w-[300px]">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search by lot, customer or supplier..."
              className="pl-8 pr-3 py-1.5 text-[12px] border border-[#D1EDE0] bg-white rounded-md focus:outline-none focus:ring-1 focus:ring-[#4CAF80] w-full"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead className="sticky top-0 z-10 bg-[#F8FAFA] border-b border-[#D1EDE0]">
            <tr>
              <th className="py-2.5 px-4 w-[40px] text-[11px] text-gray-500 font-medium">
                #
              </th>
              <th className="py-2.5 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider">
                Type
              </th>
              <th
                className="py-2.5 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("lote")}
              >
                <div className="flex items-center">
                  Lot <SortIcon columnKey="lote" />
                </div>
              </th>
              <th
                className="py-2.5 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("documentNumber")}
              >
                <div className="flex items-center">
                  Document # <SortIcon columnKey="documentNumber" />
                </div>
              </th>
              <th
                className="py-2.5 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("date")}
              >
                <div className="flex items-center">
                  Date <SortIcon columnKey="date" />
                </div>
              </th>
              <th
                className="py-2.5 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right cursor-pointer hover:bg-gray-50"
                onClick={() => handleSort("costPrice")}
              >
                <div className="flex items-center justify-end">
                  Cost/Price <SortIcon columnKey="costPrice" />
                </div>
              </th>
              <th className="py-2.5 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider">
                Supplier/Customer
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((t, idx) => (
              <tr
                key={t.id}
                className={cn(
                  "border-b border-[#D1EDE0] hover:bg-[#F8FAFA] transition-colors group",
                  getRowStyle(t),
                )}
              >
                <td className="py-2.5 px-4 text-[11px] text-gray-500">
                  {(page - 1) * itemsPerPage + idx + 1}
                </td>
                <td className="py-2.5 px-4">
                  <div className="flex flex-col">
                    <span
                      className={cn(
                        "w-fit text-sm px-2 py-0.5 rounded-full font-semibold",
                        getTypeLabel(t) === "Entry"
                          ? "bg-[#EAF8EF] text-[#1B5E3C]"
                          : "bg-[#FEEDEE] text-[#B42318]",
                      )}
                    >
                      {getTypeLabel(t) === "Entry" ? "↗ Entry" : "↙ Exit"}
                    </span>
                    <span className="text-sm text-gray-500 mt-1">
                      {t.transac}
                    </span>
                  </div>
                </td>
                <td className="py-2.5 px-4 font-mono text-sm text-[#1B5E3C] font-semibold">
                  {t.lote ?? "-"}
                </td>
                <td className="py-2.5 px-4 font-mono text-sm text-gray-600">
                  {t.documentNumber ?? "-"}
                </td>
                <td className="py-2.5 px-4 text-sm text-gray-600">{t.date}</td>
                <td className="py-2.5 px-4 text-right">
                  {getTypeLabel(t) === "Exit" ? (
                    <div className="inline-flex flex-col items-end text-sm text-gray-600 leading-tight">
                      <span>
                        Average cost:
                        <span className="font-mono font-semibold text-[#B42318] ml-1">
                          $
                          {(t.costPrice ?? 0).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </span>
                      <span className="mt-1">
                        Sale price:
                        <span className="font-mono font-semibold text-[#0A2E1E] ml-1">
                          $
                          {(t.salePrice ?? 0).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </span>
                    </div>
                  ) : (
                    <div className="inline-flex flex-col items-end">
                      <span
                        className={cn(
                          "font-mono text-sm font-bold",
                          t.isPendingCostZero
                            ? "text-[#B45309]"
                            : "text-[#1B5E3C]",
                        )}
                      >
                        $
                        {(t.costPrice ?? 0).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                      {t.isPendingCostZero && (
                        <span className="text-[10px] text-[#B45309] mt-1">
                          Pending definitive cost
                        </span>
                      )}
                    </div>
                  )}
                </td>
                <td className="py-2.5 px-4 text-[12px] text-[#0A2E1E] font-medium">
                  {t.csmSppl}
                </td>
              </tr>
            ))}
            {paginatedData.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="py-8 text-center text-sm text-gray-400"
                >
                  No transactions match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between p-3 border-t border-[#D1EDE0] bg-white">
          <div className="flex gap-2 ml-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="h-8 border-[#D1EDE0]"
            >
              <ChevronLeft size={14} className="mr-1" /> Prev
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="h-8 border-[#D1EDE0]"
            >
              Next <ChevronRight size={14} className="ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
