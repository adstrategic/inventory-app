"use client";

import React from "react";

interface BillingSummaryProps {
  invoicesStr: string;
  totalRevenue: number;
  paidAmount: number;
  outstandingAmount: number;
}

export function BillingSummaryBar({ invoicesStr, totalRevenue, paidAmount, outstandingAmount }: BillingSummaryProps) {
  return (
    <div className="sticky bottom-6 z-20 mx-auto w-[90%] max-w-5xl bg-[#EBF5F0] border border-[#D1EDE0] rounded-2xl px-6 py-4 h-[78px] flex items-center justify-center shadow-lg transition-all duration-300 hover:shadow-[0_0_20px_rgba(27,94,60,0.3)] hover:border-[#1B5E3C] hover:-translate-y-1 mb-6">
      <div className="flex overflow-x-auto whitespace-nowrap overflow-y-hidden custom-scrollbar divide-x divide-[#D1EDE0] w-full pb-1">
        {/* Total Invoices */}
        <div className="flex-1 flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-600 font-medium">Total Invoices</span>
          <span className="text-2xl font-bold text-[#0A2E1E]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            {invoicesStr}
          </span>
        </div>

        {/* Total Revenue */}
        <div className="flex-1 flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-600 font-medium">Total Revenue USD</span>
          <span className="text-2xl font-bold text-[#0A2E1E]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        {/* Paid USD */}
        <div className="flex-1 flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-600 font-medium">Paid USD</span>
          <span className="text-2xl font-bold text-[#4CAF80]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            ${paidAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        {/* Outstanding */}
        <div className="flex-1 flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-600 font-medium">Outstanding USD</span>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-[#FF4757]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
              ${outstandingAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
