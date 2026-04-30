"use client";

import React from "react";
import { FileText, DollarSign, CheckCircle, AlertCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface BillingKPIStripProps {
  totalInvoices: number;
  totalRevenue: number;
  paidAmount: number;
  outstandingAmount: number;
}

export function BillingKPIStrip({ totalInvoices, totalRevenue, paidAmount, outstandingAmount }: BillingKPIStripProps) {
  const kpis = [
    {
      id: "total-inv",
      title: "Total Invoices",
      value: totalInvoices.toString(),
      subtext: "All time invoices",
      icon: <FileText size={20} color="#2C8555" />,
      valueColor: "text-[#0A2E1E]",
      tooltip: "Total number of invoices issued in the system."
    },
    {
      id: "total-rev",
      title: "Total Revenue",
      value: `$${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtext: "Total billed amount",
      icon: <DollarSign size={20} color="#4CAF80" />,
      valueColor: "text-[#4CAF80]",
      tooltip: "Sum of all invoice amounts before tax."
    },
    {
      id: "paid-amt",
      title: "Paid Amount",
      value: `$${paidAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtext: "Collected payments",
      icon: <CheckCircle size={20} color="#4CAF80" />,
      valueColor: "text-[#4CAF80]",
      tooltip: "Total amount actually collected from all invoices."
    },
    {
      id: "out-amt",
      title: "Outstanding",
      value: `$${outstandingAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtext: "Pending + Overdue",
      icon: <AlertCircle size={20} color="#FF4757" />,
      valueColor: "text-[#FF4757]",
      tooltip: "Total Revenue minus Paid Amount. Includes pending and overdue invoices."
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
      <TooltipProvider delayDuration={200}>
        {kpis.map((kpi) => (
          <Tooltip key={kpi.id}>
            <TooltipTrigger asChild>
              <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_0_15px_rgba(27,94,60,0.25)] hover:border-[#1B5E3C] hover:-translate-y-1 cursor-default min-h-[120px]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12px] uppercase tracking-wider text-gray-600 font-medium">
                    {kpi.title}
                  </span>
                  {kpi.icon}
                </div>
                
                <div>
                  <div className={`text-[28px] font-bold leading-none mb-1 ${kpi.valueColor}`} style={{ fontFamily: '"JetBrains Mono", monospace' }}>
                    {kpi.value}
                  </div>
                  <div className="text-[11px] font-medium text-gray-600">
                    {kpi.subtext}
                  </div>
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent sideOffset={5} className="bg-[#16A5AD] text-white text-xs border-none px-3 py-2 z-[100]">
              {kpi.tooltip}
            </TooltipContent>
          </Tooltip>
        ))}
      </TooltipProvider>
    </div>
  );
}
