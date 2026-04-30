"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface KardexSummaryProps {
  totalStock: number;
  avgUnitCost: number;
  totalValue: number;
  totalInputs: number;
  totalOutputs: number;
  isFiltered: boolean;
}

export function KardexSummaryBar({ totalStock, avgUnitCost, totalValue, totalInputs, totalOutputs, isFiltered }: KardexSummaryProps) {
  return (
    <div className="sticky bottom-0 z-20 w-full bg-[#EBF5F0] border-t-2 border-[#D1EDE0] h-[72px] px-6 shadow-[0_-4px_15px_rgba(27,94,60,0.05)] transition-all duration-300 flex items-center justify-center mt-auto">
      <div className="flex overflow-x-auto whitespace-nowrap overflow-y-hidden custom-scrollbar divide-x divide-[#D1EDE0] w-full max-w-6xl pb-1">
        
        {/* Total Stock */}
        <div className="flex-1 flex flex-col items-center px-4">
          <span className="text-[10px] uppercase tracking-wider text-gray-600 font-medium">Stock Units</span>
          <span className="text-[20px] font-bold text-[#0A2E1E]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            {totalStock.toLocaleString()}
          </span>
        </div>

        {/* Avg Unit Cost */}
        <div className="flex-1 flex flex-col items-center px-4">
          <span className="text-[10px] uppercase tracking-wider text-gray-600 font-medium">Unit Cost (Avg)</span>
          <span className="text-[20px] font-bold text-[#0A2E1E]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            ${avgUnitCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        {/* Total Value */}
        <div className="flex-[1.5] flex flex-col items-center px-4">
          <span className="text-[10px] uppercase tracking-wider text-gray-600 font-medium">Total Value</span>
          <span className={cn("text-[20px] font-bold", isFiltered ? "text-[#1B5E3C]" : "text-[#0A2E1E]")} style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        {/* Total Inputs */}
        <div className="flex-1 flex flex-col items-center px-4">
          <span className="text-[10px] uppercase tracking-wider text-gray-600 font-medium">Total Inputs</span>
          <span className="text-[20px] font-bold text-[#4CAF80]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            {totalInputs.toLocaleString()}
          </span>
        </div>
        
        {/* Total Outputs */}
        <div className="flex-1 flex flex-col items-center px-4">
          <span className="text-[10px] uppercase tracking-wider text-gray-600 font-medium">Total Outputs</span>
          <span className="text-[20px] font-bold text-[#FF4757]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            {totalOutputs.toLocaleString()}
          </span>
        </div>

      </div>
    </div>
  );
}
