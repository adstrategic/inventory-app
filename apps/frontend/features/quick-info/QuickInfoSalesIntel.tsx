"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Trophy, MapPin, Users, Package } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useQuickInfoSales } from "./hooks/useQuickInfo";
import {
  QuickInfoEmptyRow,
  QuickInfoTabState,
} from "./components/QuickInfoTabState";
import {
  barClass,
  barWidth,
  compactMoney,
  fullMoney,
  pluralize,
  shortDate,
} from "./lib/quick-info-format";

/** Product bars fade from house green to grey as share of sales falls. */
const PRODUCT_BAR_TONES = ["green", "green", "blue", "amber", "neutral", "neutral"] as const;

export function QuickInfoSalesIntel() {
  const { data, isPending, error, refetch } = useQuickInfoSales();

  return (
    <QuickInfoTabState
      loading={isPending}
      error={error}
      onRetry={() => void refetch()}
      kpiCount={3}
      cardCount={3}
    >
      {data && <SalesIntelContent data={data} />}
    </QuickInfoTabState>
  );
}

function SalesIntelContent({
  data,
}: {
  data: NonNullable<ReturnType<typeof useQuickInfoSales>["data"]>;
}) {
  const { kpis, topBuyers, salesByRegion, vendorPerformance, topProducts } = data;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">

      {/* KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="text-[12px] uppercase tracking-wider text-gray-600 font-bold mb-2">Top client this month</div>
          <div className="text-[24px] font-bold text-[#0A2E1E] mb-1">{kpis.topClient?.name ?? "—"}</div>
          <div className="text-[12px] text-gray-600 font-medium">
            {kpis.topClient
              ? `${fullMoney(kpis.topClient.amount)} • ${pluralize(kpis.topClient.invoiceCount, "invoice", "invoices")}`
              : "No invoices issued yet"}
          </div>
        </div>

        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="text-[12px] uppercase tracking-wider text-gray-600 font-bold mb-2">Active clients</div>
          <div className="text-[28px] font-bold text-[#0A2E1E] mb-1 font-mono">{kpis.activeClientCount}</div>
          <div className="text-[12px] text-[#4CAF80] font-medium">
            {kpis.activeClientDelta >= 0 ? "+" : ""}{kpis.activeClientDelta} vs last month
          </div>
        </div>

        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="text-[12px] uppercase tracking-wider text-gray-600 font-bold mb-2">Average days to pay</div>
          <div className="text-[28px] font-bold text-[#FFD93D] mb-1 font-mono">
            {kpis.avgPaymentDays !== null ? `${kpis.avgPaymentDays}d` : "—"}
          </div>
          <div className="text-[12px] text-[#854F0B] font-medium">
            {kpis.avgPaymentDays !== null ? "on invoices paid this month" : "No invoices paid yet"}
          </div>
        </div>
      </div>

      {/* Who buys the most */}
      <Card className="rounded-xl border-[#D1EDE0] shadow-sm bg-white">
        <CardHeader className="pb-3 border-b border-gray-100 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy size={16} className="text-[#FFD93D]" />
            <CardTitle className="text-[15px] font-bold text-[#0A2E1E]">Who buys the most?</CardTitle>
          </div>
          <Link href="/billing-consultation" className="text-[12px] text-[#4CAF80] font-medium flex items-center hover:text-[#1B5E3C] transition-colors">
            Full analysis <ArrowUpRight size={14} className="ml-1" />
          </Link>
        </CardHeader>
        <CardContent className="pt-6">
          {topBuyers.length === 0 ? (
            <QuickInfoEmptyRow message="No sales in this period yet." />
          ) : (
            <div className="flex flex-col gap-4">
              {topBuyers.map((buyer) => (
                <div key={buyer.clientId} className="flex items-center gap-4">
                  <span className="w-36 text-[13px] font-semibold text-gray-700 truncate">{buyer.name}</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#1B5E3C]" style={{ width: barWidth(buyer.percentage) }}></div>
                  </div>
                  <span className="w-20 text-right font-mono font-bold text-[13px] text-[#0A2E1E]">
                    {fullMoney(buyer.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">

        {/* Sales by region */}
        <Card className="rounded-xl border-[#D1EDE0] shadow-sm bg-white">
          <CardHeader className="pb-3 border-b border-gray-100 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-[#0A2E1E]" />
              <CardTitle className="text-[15px] font-bold text-[#0A2E1E]">Sales by region</CardTitle>
            </div>
            <Link href="/sales" className="text-[12px] text-[#4CAF80] font-medium flex items-center hover:text-[#1B5E3C] transition-colors">
              By product <ArrowUpRight size={14} className="ml-1" />
            </Link>
          </CardHeader>
          <CardContent className="pt-0 px-0">
            {salesByRegion.length === 0 ? (
              <QuickInfoEmptyRow message="No sales in this period yet." />
            ) : (
              <div className="flex flex-col divide-y divide-gray-100">
                {salesByRegion.map((reg) => (
                  <div key={reg.regionName} className="flex items-center justify-between p-4 hover:bg-[#F8FAFA] transition-colors">
                    <div className="flex flex-col">
                      <span className="text-[13px] font-bold text-[#0A2E1E]">{reg.regionName}</span>
                      <span className="text-[11px] text-gray-500 max-w-[220px] truncate" title={reg.clientNames.join(" • ")}>
                        {reg.clientNames.join(" • ")}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-[13px] text-[#0A2E1E]">{compactMoney(reg.amount)}</span>
                      <span className="text-[10px] font-bold bg-[#E6F1FB] text-[#185FA5] px-2 py-0.5 rounded w-12 text-center">{reg.percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Vendor performance */}
        <Card className="rounded-xl border-[#D1EDE0] shadow-sm bg-white">
          <CardHeader className="pb-3 border-b border-gray-100 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-[#0A2E1E]" />
              <CardTitle className="text-[15px] font-bold text-[#0A2E1E]">Performance by vendor</CardTitle>
            </div>
            <Link href="/vendors" className="text-[12px] text-[#4CAF80] font-medium flex items-center hover:text-[#1B5E3C] transition-colors">
              Details <ArrowUpRight size={14} className="ml-1" />
            </Link>
          </CardHeader>
          <CardContent className="pt-0 px-0">
            {vendorPerformance.length === 0 ? (
              <QuickInfoEmptyRow message="No sales in this period yet." />
            ) : (
              <div className="flex flex-col divide-y divide-gray-100">
                {vendorPerformance.map((seller) => (
                  <div key={seller.vendorId} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 hover:bg-[#F8FAFA] transition-colors gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#185FA5] text-white flex items-center justify-center text-[11px] font-bold">
                        {seller.initials}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[13px] font-bold text-[#0A2E1E]">{seller.name}</span>
                        <span className="text-[11px] text-gray-500 max-w-[150px] truncate" title={seller.clientNames.join(" • ")}>
                          {seller.clientNames.join(" • ")}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col items-end">
                        <span className="font-mono font-bold text-[14px] text-[#0A2E1E]">{compactMoney(seller.billed)}</span>
                        <span className="text-[10px] text-gray-500">billed</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="font-mono font-bold text-[14px] text-[#0A2E1E]">
                          {seller.avgCollectionDays !== null ? `${seller.avgCollectionDays}d` : "—"}
                        </span>
                        <span className="text-[10px] text-gray-500">to collect</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="font-mono font-bold text-[14px] text-[#0A2E1E]">{seller.recoveredPct}%</span>
                        <span className="text-[10px] text-gray-500">recovered</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

      </div>

      {/* Which product am I selling most */}
      <Card className="rounded-xl border-[#D1EDE0] shadow-sm bg-white mb-8">
        <CardHeader className="pb-3 border-b border-gray-100 flex flex-row items-center gap-2">
          <Package size={16} className="text-[#0A2E1E]" />
          <CardTitle className="text-[15px] font-bold text-[#0A2E1E]">Which product am I selling most?</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-[#F8FAFA] border border-[#D1EDE0] rounded-lg p-4">
              <div className="text-[10px] uppercase font-bold text-gray-500 mb-1">DOMINANT PRODUCT</div>
              <div className="text-[18px] font-bold text-[#0A2E1E] mb-1">{topProducts.dominant?.product ?? "—"}</div>
              <div className="text-[11px] text-gray-500">
                {topProducts.dominant ? `${topProducts.dominant.percentage}% of sales this month` : "No sales in this period"}
              </div>
            </div>
            <div className="bg-[#F8FAFA] border border-[#D1EDE0] rounded-lg p-4">
              <div className="text-[10px] uppercase font-bold text-gray-500 mb-1">HIGHEST PRICE ACHIEVED</div>
              <div className="text-[18px] font-bold text-[#4CAF80] mb-1">
                {topProducts.highestPrice ? `${fullMoney(topProducts.highestPrice.unitPrice)} / unit` : "—"}
              </div>
              <div className="text-[11px] text-gray-500">
                {topProducts.highestPrice
                  ? `${topProducts.highestPrice.product} • ${topProducts.highestPrice.clientName} • ${shortDate(topProducts.highestPrice.date)}`
                  : "No sales in this period"}
              </div>
            </div>
          </div>
          {topProducts.list.length === 0 ? (
            <QuickInfoEmptyRow message="No product sales in this period yet." />
          ) : (
            <div className="flex flex-col gap-3">
              {topProducts.list.map((prod, i) => (
                <div key={prod.invcaruniId} className="flex items-center gap-4">
                  <span className="w-28 text-[13px] font-semibold text-gray-700 truncate">{prod.product}</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={cn("h-full", barClass(PRODUCT_BAR_TONES[i] ?? "neutral"))}
                      style={{ width: barWidth(prod.percentage, 1) }}
                    ></div>
                  </div>
                  <span className="w-12 text-right font-mono font-bold text-[13px] text-[#0A2E1E]">
                    {prod.percentage}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
