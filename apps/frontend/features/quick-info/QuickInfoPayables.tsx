"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, AlertCircle } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useQuickInfoPayables } from "./hooks/useQuickInfo";
import {
  QuickInfoEmptyRow,
  QuickInfoTabState,
} from "./components/QuickInfoTabState";
import {
  badgeClass,
  compactMoney,
  compactUnits,
  fullMoney,
  pluralize,
  shortDate,
  supplierStatusLabel,
  supplierStatusTone,
  textClass,
} from "./lib/quick-info-format";

export function QuickInfoPayables() {
  const { data, isPending, error, refetch } = useQuickInfoPayables();

  return (
    <QuickInfoTabState
      loading={isPending}
      error={error}
      onRetry={() => void refetch()}
      kpiCount={3}
      cardCount={2}
    >
      {data && <PayablesContent data={data} />}
    </QuickInfoTabState>
  );
}

function PayablesContent({
  data,
}: {
  data: NonNullable<ReturnType<typeof useQuickInfoPayables>["data"]>;
}) {
  const { kpis, suppliers, incompleteLots } = data;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">

      {/* KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total A/P */}
        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="text-[12px] uppercase tracking-wider text-gray-600 font-bold mb-2">A/P total</div>
          <div className="text-[28px] font-bold text-[#0A2E1E] mb-1 font-mono">{compactMoney(kpis.total)}</div>
          <div className="text-[12px] text-gray-600 font-medium">{pluralize(kpis.activeSupplierCount, "active supplier", "active suppliers")}</div>
        </div>

        {/* Due soon */}
        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="text-[12px] uppercase tracking-wider text-gray-600 font-bold mb-2">Due in next {kpis.dueWithinDays} days</div>
          <div className="text-[28px] font-bold text-[#FFD93D] mb-1 font-mono">{compactMoney(kpis.dueWithinAmount)}</div>
          <div className="text-[12px] text-[#854F0B] font-medium">
            {kpis.dueWithinTopSupplier ? `${kpis.dueWithinTopSupplier} leads` : "Nothing due in this window"}
          </div>
        </div>

        {/* Lots without cost */}
        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="text-[12px] uppercase tracking-wider text-gray-600 font-bold mb-2">Lots without cost</div>
          <div className="text-[28px] font-bold text-[#FF4757] mb-1 font-mono">{kpis.pendingCostLotCount}</div>
          <div className="text-[12px] text-[#FF4757] font-medium">Margin cannot be calculated</div>
        </div>
      </div>

      {/* Balance by supplier */}
      <Card className="rounded-xl border-[#D1EDE0] shadow-sm bg-white">
        <CardHeader className="pb-3 border-b border-gray-100 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 size={16} className="text-[#0A2E1E]" />
            <CardTitle className="text-[15px] font-bold text-[#0A2E1E]">Balance by supplier</CardTitle>
          </div>
          <Link href="/payables-billing" className="text-[12px] text-[#4CAF80] font-medium flex items-center hover:text-[#1B5E3C] transition-colors">
            Details <ArrowUpRight size={14} className="ml-1" />
          </Link>
        </CardHeader>
        <CardContent className="pt-0 px-0">
          {suppliers.length === 0 ? (
            <QuickInfoEmptyRow message="No outstanding supplier balances." />
          ) : (
            <div className="flex flex-col divide-y divide-gray-100">
              {suppliers.map((supplier) => (
                <div key={supplier.supplierId} className="flex items-center justify-between p-4 hover:bg-[#F8FAFA] transition-colors">
                  <div className="flex flex-col">
                    <span className="text-[13px] font-bold text-[#0A2E1E]">{supplier.name}</span>
                    <span className="text-[11px] text-gray-500">
                      {pluralize(supplier.openInvoiceCount, "open invoice", "open invoices")}
                      {supplier.lastInvoiceDate && ` • latest ${shortDate(supplier.lastInvoiceDate)}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={cn("font-mono font-bold text-[14px]", textClass(supplierStatusTone(supplier.status)))}>
                      {fullMoney(supplier.balance)}
                    </span>
                    <span className={cn("text-[10px] uppercase font-bold px-2 py-0.5 rounded tracking-wider w-20 text-center", badgeClass(supplierStatusTone(supplier.status)))}>
                      {supplierStatusLabel(supplier.status)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Incomplete lots */}
      <Card className="rounded-xl border-[#D1EDE0] shadow-sm bg-white">
        <CardHeader className="pb-3 border-b border-gray-100 flex flex-row items-center gap-2">
          <AlertCircle size={16} className="text-[#FFD93D]" />
          <CardTitle className="text-[15px] font-bold text-[#0A2E1E]">Lots with incomplete data</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {incompleteLots.length === 0 ? (
            <QuickInfoEmptyRow message="Every received lot has its cost registered." />
          ) : (
            <div className="flex flex-col gap-4">
              {incompleteLots.map((lot) => (
                <Link key={lot.packageListId} href="/accounts-payable/register" className="flex items-start justify-between hover:opacity-80 transition-opacity">
                  <div className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full mt-1.5 bg-[#FF4757]"></div>
                    <div className="flex flex-col">
                      <span className="text-[13px] font-bold text-[#0A2E1E]">{lot.supplierName} — cost pending</span>
                      <span className="text-[11px] text-gray-500">
                        Lot {lot.orgSecuencia} • PO #{lot.purchaseOrderNumber} • {shortDate(lot.receptionDate)} • {compactUnits(lot.totalQuantity)} units
                      </span>
                    </div>
                  </div>
                  <span className={cn("text-[10px] uppercase font-bold px-2 py-0.5 rounded tracking-wider whitespace-nowrap ml-2", badgeClass("red"))}>
                    no cost
                  </span>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
