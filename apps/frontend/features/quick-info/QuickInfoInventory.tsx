"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Package, Ship } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useQuickInfoInventory } from "./hooks/useQuickInfo";
import {
  QuickInfoEmptyRow,
  QuickInfoTabState,
} from "./components/QuickInfoTabState";
import {
  badgeClass,
  barClass,
  barWidth,
  compactUnits,
  fullMoney,
  lotStatusLabel,
  lotStatusTone,
  shortDate,
} from "./lib/quick-info-format";

/** Stock bars run from the house green down to grey as share of stock falls. */
const STOCK_BAR_TONES = ["green", "green", "blue", "amber", "neutral", "neutral"] as const;

export function QuickInfoInventory() {
  const { data, isPending, error, refetch } = useQuickInfoInventory();

  return (
    <QuickInfoTabState
      loading={isPending}
      error={error}
      onRetry={() => void refetch()}
      kpiCount={4}
      cardCount={2}
    >
      {data && <InventoryContent data={data} />}
    </QuickInfoTabState>
  );
}

function InventoryContent({
  data,
}: {
  data: NonNullable<ReturnType<typeof useQuickInfoInventory>["data"]>;
}) {
  const { kpis, stockByProduct, latestLots } = data;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">

      {/* KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="text-[12px] uppercase tracking-wider text-gray-600 font-bold mb-2">Total in warehouse</div>
          <div className="text-[28px] font-bold text-[#0A2E1E] mb-1 font-mono">{compactUnits(kpis.stockUnits)}</div>
          <div className="text-[12px] text-gray-600 font-medium">units on hand</div>
        </div>

        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="text-[12px] uppercase tracking-wider text-gray-600 font-bold mb-2">Lots received</div>
          <div className="text-[28px] font-bold text-[#0A2E1E] mb-1 font-mono">{kpis.lotsThisMonth}</div>
          <div className="text-[12px] text-gray-600 font-medium">in the active period</div>
        </div>

        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="text-[12px] uppercase tracking-wider text-gray-600 font-bold mb-2">Rotation (DIO)</div>
          <div className="text-[28px] font-bold text-[#0A2E1E] mb-1 font-mono">{kpis.globalDio}d</div>
          <div className="text-[12px] text-gray-600 font-medium">average days in warehouse</div>
        </div>

        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="text-[12px] uppercase tracking-wider text-gray-600 font-bold mb-2">Last lot</div>
          <div className="text-[28px] font-bold text-[#0A2E1E] mb-1 font-mono">
            {kpis.lastLot ? shortDate(kpis.lastLot.receptionDate) : "—"}
          </div>
          <div className="text-[12px] text-gray-600 font-medium">
            {kpis.lastLot
              ? `${kpis.lastLot.supplierName} • ${compactUnits(kpis.lastLot.quantity)} units`
              : "No lots received yet"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">

        {/* Current stock */}
        <Card className="rounded-xl border-[#D1EDE0] shadow-sm bg-white">
          <CardHeader className="pb-3 border-b border-gray-100 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Package size={16} className="text-[#0A2E1E]" />
              <CardTitle className="text-[15px] font-bold text-[#0A2E1E]">Current stock by product</CardTitle>
            </div>
            <Link href="/kardex" className="text-[12px] text-[#4CAF80] font-medium flex items-center hover:text-[#1B5E3C] transition-colors">
              Kardex <ArrowUpRight size={14} className="ml-1" />
            </Link>
          </CardHeader>
          <CardContent className="pt-6">
            {stockByProduct.length === 0 ? (
              <QuickInfoEmptyRow message="No stock on hand for this period." />
            ) : (
              <div className="flex flex-col gap-4">
                {stockByProduct.map((prod, i) => (
                  <div key={prod.invcaruniId} className="flex items-center gap-4">
                    <span className="w-28 text-[13px] font-semibold text-gray-700 truncate">{prod.product}</span>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={cn("h-full", barClass(STOCK_BAR_TONES[i] ?? "neutral"))}
                        style={{ width: barWidth(prod.percentage) }}
                      ></div>
                    </div>
                    <span className="w-20 text-right font-mono font-bold text-[13px] text-[#0A2E1E]">
                      {compactUnits(prod.stock)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Latest lots */}
        <Card className="rounded-xl border-[#D1EDE0] shadow-sm bg-white">
          <CardHeader className="pb-3 border-b border-gray-100 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Ship size={16} className="text-[#0A2E1E]" />
              <CardTitle className="text-[15px] font-bold text-[#0A2E1E]">Latest lots — status</CardTitle>
            </div>
            <Link href="/inventory" className="text-[12px] text-[#4CAF80] font-medium flex items-center hover:text-[#1B5E3C] transition-colors">
              All lots <ArrowUpRight size={14} className="ml-1" />
            </Link>
          </CardHeader>
          <CardContent className="pt-0 px-0">
            {latestLots.length === 0 ? (
              <QuickInfoEmptyRow message="No lots received yet." />
            ) : (
              <div className="flex flex-col divide-y divide-gray-100">
                {latestLots.map((lot) => (
                  <div key={lot.packageListId} className="flex items-center justify-between p-4 hover:bg-[#F8FAFA] transition-colors">
                    <div className="flex items-center gap-4">
                      <span className="text-[12px] font-mono text-gray-500 w-12">Lot {lot.orgSecuencia}</span>
                      <div className="flex flex-col">
                        <span className="text-[13px] font-bold text-[#0A2E1E]">{lot.supplierName}</span>
                        <span className="text-[11px] text-gray-500">
                          {shortDate(lot.receptionDate)} • {compactUnits(lot.quantity)} units
                          {lot.costUsd !== null && ` • ${fullMoney(lot.costUsd)}`}
                        </span>
                      </div>
                    </div>
                    <span className={cn("text-[10px] uppercase font-bold px-2 py-0.5 rounded tracking-wider w-24 text-center whitespace-nowrap", badgeClass(lotStatusTone(lot.status)))}>
                      {lotStatusLabel(lot.status)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
