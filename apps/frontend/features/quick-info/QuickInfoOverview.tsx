"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, TrendingUp, HandCoins, Building2, Scale } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useQuickInfoOverview } from "./hooks/useQuickInfo";
import {
  QuickInfoEmptyRow,
  QuickInfoTabState,
} from "./components/QuickInfoTabState";
import {
  badgeClass,
  barWidth,
  clientStatusLabel,
  clientStatusTone,
  compactMoney,
  dateRangeLabel,
  deltaLabel,
  dotClass,
  fullMoney,
  pluralize,
  severityTone,
  signedCompactMoney,
} from "./lib/quick-info-format";

export function QuickInfoOverview() {
  const { data, isPending, error, refetch } = useQuickInfoOverview();

  return (
    <QuickInfoTabState
      loading={isPending}
      error={error}
      onRetry={() => void refetch()}
      kpiCount={4}
      cardCount={2}
    >
      {data && <OverviewContent data={data} />}
    </QuickInfoTabState>
  );
}

function OverviewContent({
  data,
}: {
  data: NonNullable<ReturnType<typeof useQuickInfoOverview>["data"]>;
}) {
  const { kpis, attention, financialSummary, topClients } = data;

  // The four summary bars are scaled against the largest of them, so the
  // longest bar always fills the track and the rest stay proportional.
  const summaryPeak = Math.max(
    financialSummary.receivablesTotal,
    financialSummary.payablesTotal,
    financialSummary.collectedThisMonth,
    financialSummary.salesThisMonth,
    1,
  );
  const summaryBars = [
    {
      label: "A/R total",
      value: financialSummary.receivablesTotal,
      bar: "bg-[#1B5E3C]",
    },
    {
      label: "A/P total",
      value: financialSummary.payablesTotal,
      bar: "bg-[#FF4757]",
    },
    {
      label: "Collected",
      value: financialSummary.collectedThisMonth,
      bar: "bg-[#185FA5]",
    },
    {
      label: "Sales",
      value: financialSummary.salesThisMonth,
      bar: "bg-gray-400",
    },
  ];

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">

      {/* KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Sales */}
        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={16} className="text-[#0A2E1E]" />
            <span className="text-[12px] uppercase tracking-wider text-gray-600 font-bold">Sales this month</span>
          </div>
          <div className="text-[28px] font-bold text-[#0A2E1E] mb-1 font-mono">{compactMoney(kpis.salesThisMonth)}</div>
          <div className="text-[12px] text-[#1B5E3C] bg-[#EAF3DE] inline-block px-1.5 rounded font-medium">{deltaLabel(kpis.salesDeltaPct)}</div>
        </div>

        {/* A/R */}
        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <HandCoins size={16} className="text-[#0A2E1E]" />
            <span className="text-[12px] uppercase tracking-wider text-gray-600 font-bold">Owed to me (A/R)</span>
          </div>
          <div className="text-[28px] font-bold text-[#FF4757] mb-1 font-mono">{compactMoney(kpis.receivablesTotal)}</div>
          <div className="text-[12px] text-[#FF4757] font-medium">{compactMoney(kpis.receivablesOverdueAmount)} overdue now</div>
        </div>

        {/* A/P */}
        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Building2 size={16} className="text-[#0A2E1E]" />
            <span className="text-[12px] uppercase tracking-wider text-gray-600 font-bold">I owe (A/P)</span>
          </div>
          <div className="text-[28px] font-bold text-[#0A2E1E] mb-1 font-mono">{compactMoney(kpis.payablesTotal)}</div>
          <div className="text-[12px] text-gray-600 font-medium">{pluralize(kpis.activeSupplierCount, "active supplier", "active suppliers")}</div>
        </div>

        {/* Net Position */}
        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Scale size={16} className="text-[#0A2E1E]" />
            <span className="text-[12px] uppercase tracking-wider text-gray-600 font-bold">Net position</span>
          </div>
          <div className={cn("text-[28px] font-bold mb-1 font-mono", kpis.netPosition >= 0 ? "text-[#4CAF80]" : "text-[#FF4757]")}>
            {signedCompactMoney(kpis.netPosition)}
          </div>
          <div className="text-[12px] text-[#1B5E3C] font-medium">
            {kpis.netPosition >= 0 ? "A/R exceeds A/P" : "A/P exceeds A/R"}
          </div>
        </div>
      </div>

      {/* Main 2 Cols */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">

        {/* Needs attention */}
        <Card className="rounded-xl border-[#D1EDE0] shadow-sm flex flex-col h-full bg-white">
          <CardHeader className="pb-3 border-b border-gray-100 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#FF4757]"></div>
              <CardTitle className="text-[15px] font-bold text-[#0A2E1E]">Needs attention today</CardTitle>
            </div>
            <Link href="/accounts-receivable" className="text-[12px] text-[#4CAF80] font-medium flex items-center hover:text-[#1B5E3C] transition-colors">
              View A/R <ArrowUpRight size={14} className="ml-1" />
            </Link>
          </CardHeader>
          <CardContent className="pt-4 flex-1">
            {attention.length === 0 ? (
              <QuickInfoEmptyRow message="Nothing needs attention right now." />
            ) : (
              <div className="flex flex-col gap-4">
                {attention.map(alert => (
                  <Link key={alert.id} href={alert.href} className="flex items-start justify-between hover:opacity-80 transition-opacity">
                    <div className="flex items-start gap-3">
                      <div className={cn("w-1.5 h-1.5 rounded-full mt-1.5", dotClass(severityTone(alert.severity)))}></div>
                      <div className="flex flex-col">
                        <span className="text-[13px] font-semibold text-[#0A2E1E]">{alert.title}</span>
                        <span className="text-[11px] text-gray-500">{alert.detail}</span>
                      </div>
                    </div>
                    <span className={cn("text-[10px] uppercase font-bold px-2 py-0.5 rounded tracking-wider whitespace-nowrap ml-2", badgeClass(severityTone(alert.severity)))}>
                      {alert.badge}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Financial summary */}
        <Card className="rounded-xl border-[#D1EDE0] shadow-sm flex flex-col h-full bg-white">
          <CardHeader className="pb-3 border-b border-gray-100">
            <CardTitle className="text-[15px] font-bold text-[#0A2E1E] flex items-center gap-2">
              <TrendingUp size={16} /> Financial summary
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 flex-1 flex flex-col justify-between">

            <div className="flex flex-col gap-5 mb-8">
              {summaryBars.map((row) => (
                <div key={row.label} className="flex items-center gap-3">
                  <span className="w-24 text-[12px] font-semibold text-gray-600">{row.label}</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className={cn("h-full", row.bar)} style={{ width: barWidth((row.value / summaryPeak) * 100, 0) }}></div>
                  </div>
                  <span className="w-12 text-right font-mono font-bold text-[13px] text-[#0A2E1E]">{compactMoney(row.value)}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#F8FAFA] border border-[#D1EDE0] rounded-lg p-4">
                <div className="text-[11px] uppercase tracking-wider text-gray-500 font-bold mb-1">DSO (DAYS TO COLLECT)</div>
                <div className="text-[24px] font-mono font-bold text-[#0A2E1E] mb-1">{financialSummary.dso}d</div>
                <div className="text-[11px] text-gray-500">agreed terms: {financialSummary.avgTermDays}d</div>
              </div>
              <div className="bg-[#F8FAFA] border border-[#D1EDE0] rounded-lg p-4">
                <div className="text-[11px] uppercase tracking-wider text-gray-500 font-bold mb-1">LOTS RECEIVED</div>
                <div className="text-[24px] font-mono font-bold text-[#0A2E1E] mb-1">{financialSummary.packageListsThisMonth}</div>
                <div className="text-[11px] text-gray-500">{dateRangeLabel(financialSummary.packageListRangeStart, financialSummary.packageListRangeEnd)}</div>
              </div>
            </div>

          </CardContent>
        </Card>

      </div>

      {/* Top clients */}
      <div>
        <h3 className="text-[12px] uppercase tracking-wider text-gray-500 font-bold mb-3">TOP CLIENTS THIS MONTH</h3>
        {topClients.length === 0 ? (
          <Card className="rounded-xl border-[#D1EDE0] bg-white shadow-sm">
            <QuickInfoEmptyRow message="No invoices issued in this period yet." />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topClients.map((client, i) => (
              <Card key={client.clientId} className="rounded-xl border-[#D1EDE0] bg-white shadow-sm hover:shadow-[0_0_15px_rgba(27,94,60,0.1)] transition-all">
                <CardContent className="p-4 flex flex-col justify-between h-full">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-gray-500 mb-1">#{i+1} BY VOLUME</div>
                      <div className="text-[15px] font-bold text-[#0A2E1E]">{client.name}</div>
                      <div className="text-[11px] text-gray-500">
                        {pluralize(client.invoiceCount, "invoice", "invoices")}
                        {client.avgPaymentDays !== null && ` • ${client.avgPaymentDays}d avg. payment`}
                      </div>
                    </div>
                    <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase", badgeClass(clientStatusTone(client.status)))}>
                      {clientStatusLabel(client.status)}
                    </span>
                  </div>
                  <div className="text-[20px] font-bold font-mono text-[#0A2E1E]">{fullMoney(client.amount)}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
