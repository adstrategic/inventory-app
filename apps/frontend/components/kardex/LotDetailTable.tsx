"use client";

import React, { useState } from "react";
import { KardexLot, KardexProduct } from "./kardexTypes";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface LotDetailProps {
  lots: KardexLot[];
  selectedProductData: KardexProduct | null;
  selectedLot: string | null;
  onSelectLot: (id: string | null) => void;
}

export function LotDetailTable({
  lots,
  selectedProductData,
  selectedLot,
  onSelectLot,
}: LotDetailProps) {
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const totalPages = Math.ceil(lots.length / itemsPerPage) || 1;
  const paginatedData = lots.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage,
  );

  const totals = lots.reduce(
    (acc, l) => ({
      invInc: acc.invInc + l.invInc,
      inputs: acc.inputs + l.inputs,
      outputs: acc.outputs + l.outputs,
      invEnd: acc.invEnd + l.invEnd,
    }),
    { invInc: 0, inputs: 0, outputs: 0, invEnd: 0 },
  );

  return (
    <div className="bg-white border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl shadow-sm overflow-hidden flex flex-col transition-all duration-300">
      <div className="p-4 border-b border-[#D1EDE0] bg-[#F8FAFA] flex items-center gap-3">
        <div className="bg-[#0A2E1E] text-white text-[12px] font-medium px-3 py-1 rounded">
          {selectedProductData?.name ?? "All Products"}
        </div>
        <span className="text-[13px] text-gray-600 font-medium">
          Lot breakdown
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead className="sticky top-0 z-10 bg-[#F8FAFA] border-b border-[#D1EDE0]">
            <tr>
              <th className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider">
                Origin
              </th>
              <th className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider">
                Lot
              </th>
              <th className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider">
                Document #
              </th>
              <th className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider">
                Product
              </th>
              <th className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right">
                Inv.Ini.
              </th>
              <th className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right">
                Inputs
              </th>
              <th className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right">
                Outputs
              </th>
              <th className="py-2 px-4 font-semibold text-[#0A2E1E] text-[11px] uppercase tracking-wider text-right">
                Inv.End.
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((lot) => {
              const lotKey = `${lot.lote}-${lot.documento}`;
              const isSelected = selectedLot === lotKey;
              const isClosed = lot.invEnd === 0;

              return (
                <tr
                  key={lot.id}
                  onClick={() => onSelectLot(isSelected ? null : lotKey)}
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
                    {lot.invInc.toLocaleString()}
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
            {paginatedData.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="py-6 text-center text-sm text-gray-400"
                >
                  No lots found for this product.
                </td>
              </tr>
            )}
            {/* Totals Row */}
            {lots.length > 0 && (
              <tr className="bg-[#EAF3DE] border-t border-[#D1EDE0] font-bold">
                <td
                  colSpan={4}
                  className="py-2.5 px-4 text-[12px] text-[#0A2E1E] text-right uppercase tracking-wider"
                >
                  Total
                </td>
                <td className="py-2.5 px-4 text-right font-mono text-[12px] text-[#0A2E1E]">
                  {totals.invInc.toLocaleString()}
                </td>
                <td className="py-2.5 px-4 text-right font-mono text-[12px] text-[#0A2E1E]">
                  {totals.inputs.toLocaleString()}
                </td>
                <td className="py-2.5 px-4 text-right font-mono text-[12px] text-[#0A2E1E]">
                  {totals.outputs.toLocaleString()}
                </td>
                <td className="py-2.5 px-4 text-right font-mono text-[12px] text-[#0A2E1E]">
                  {totals.invEnd.toLocaleString()}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between p-2 border-t border-[#D1EDE0] bg-white">
          <div className="text-[12px] text-gray-500 px-2">
            {page} - {totalPages} / {totalPages}
          </div>
          <div className="flex gap-2 pr-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="h-7 w-7 p-0 border-[#D1EDE0]"
            >
              <ChevronLeft size={14} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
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
