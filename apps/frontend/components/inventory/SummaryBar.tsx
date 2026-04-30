import React from "react";
import { InventoryItem } from "./types";
import { Card } from "@/components/ui/card";

interface SummaryBarProps {
  data: InventoryItem[];
}

export function SummaryBar({ data }: SummaryBarProps) {
  const stockUnitsTotal = data.reduce((acc, item) => acc + item.stock, 0);
  const totalValueTotal = data.reduce((acc, item) => acc + item.totalValueUSD, 0);
  
  // DIO Calculation (weighted)
  const totalDioPoints = data.reduce((acc, item) => acc + (item.dio * item.stock), 0);
  const globalDio = stockUnitsTotal > 0 ? totalDioPoints / stockUnitsTotal : 0;

  return (
    <div className="sticky bottom-0 mt-6 z-20 bg-[#EBF5F0] border border-[#D1EDE0] rounded-xl shadow-[0_-4px_12px_rgba(0,0,0,0.04)] transition-all duration-300 hover:shadow-[0_0_15px_rgba(27,94,60,0.25)] hover:border-[#1B5E3C]">
      <div className="p-3 md:p-4 px-6 max-w-[1600px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 divide-x divide-[#D1EDE0]">
          
          <div className="px-4 text-center md:text-left">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Total Stock</p>
            <p className="text-xl font-bold text-[#0A2E1E]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
              {stockUnitsTotal.toLocaleString()}
            </p>
          </div>

          <div className="px-4 text-center md:text-left">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Total Value</p>
            <p className="text-xl font-bold text-[#1B5E3C]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
              ${totalValueTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>

          <div className="px-4 text-center md:text-left">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Global DIO</p>
            <p className="text-xl font-bold text-[#0A2E1E]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
              {globalDio.toFixed(1)} <span className="text-sm font-normal text-gray-400">days</span>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
