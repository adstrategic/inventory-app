"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useQuickInfoReceivables } from "./hooks/useQuickInfo";
import {
  QuickInfoEmptyRow,
  QuickInfoTabState,
} from "./components/QuickInfoTabState";
import {
  badgeClass,
  barClass,
  barWidth,
  compactMoney,
  debtorTone,
  fullMoney,
  invoiceStatusTone,
  pluralize,
  shortDate,
  textClass,
} from "./lib/quick-info-format";

export function QuickInfoReceivables() {
  const { data, isPending, error, refetch } = useQuickInfoReceivables();

  return (
    <QuickInfoTabState
      loading={isPending}
      error={error}
      onRetry={() => void refetch()}
      kpiCount={4}
      cardCount={2}
    >
      {data && <ReceivablesContent data={data} />}
    </QuickInfoTabState>
  );
}

function ReceivablesContent({
  data,
}: {
  data: NonNullable<ReturnType<typeof useQuickInfoReceivables>["data"]>;
}) {
  const { kpis, debtors, overdueInvoices } = data;

  // Bars are relative to the biggest debtor, so the leader fills the track.
  const debtorPeak = Math.max(...debtors.map((d) => d.balance), 1);
  const collectedDelta = kpis.collectedThisMonth - kpis.collectedPreviousMonth;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">

      {/* KPI Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Total A/R */}
        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="text-[12px] uppercase tracking-wider text-gray-600 font-bold mb-2">A/R total</div>
          <div className="text-[28px] font-bold text-[#FF4757] mb-1 font-mono">{compactMoney(kpis.total)}</div>
          <div className="text-[12px] text-[#FF4757] font-medium">{pluralize(kpis.openInvoiceCount, "open invoice", "open invoices")}</div>
        </div>

        {/* Overdue now */}
        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="text-[12px] uppercase tracking-wider text-gray-600 font-bold mb-2">Overdue now</div>
          <div className="text-[28px] font-bold text-[#FF4757] mb-1 font-mono">{compactMoney(kpis.overdueAmount)}</div>
          <div className="text-[12px] text-[#FF4757] font-medium">{pluralize(kpis.overdueInvoiceCount, "invoice", "invoices")} • act now</div>
        </div>

        {/* Due soon */}
        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="text-[12px] uppercase tracking-wider text-gray-600 font-bold mb-2">Due in {kpis.dueWithinDays} days</div>
          <div className="text-[28px] font-bold text-[#FFD93D] mb-1 font-mono">{compactMoney(kpis.dueWithinAmount)}</div>
          <div className="text-[12px] text-gray-600 font-medium">{pluralize(kpis.dueWithinCount, "invoice coming up", "invoices coming up")}</div>
        </div>

        {/* Collected */}
        <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 shadow-sm">
          <div className="text-[12px] uppercase tracking-wider text-gray-600 font-bold mb-2">Collected this month</div>
          <div className="text-[28px] font-bold text-[#4CAF80] mb-1 font-mono">{compactMoney(kpis.collectedThisMonth)}</div>
          <div className="text-[12px] text-[#1B5E3C] font-medium">
            {collectedDelta >= 0 ? "↑" : "↓"} {compactMoney(Math.abs(collectedDelta))} vs last month
          </div>
        </div>
      </div>

      {/* Debtors ranking */}
      <Card className="rounded-xl border-[#D1EDE0] shadow-sm bg-white">
        <CardHeader className="pb-3 border-b border-gray-100 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-[15px] font-bold text-[#0A2E1E] flex items-center gap-2">
              Debtors by total balance
            </CardTitle>
          </div>
          <Link href="/accounts-receivable" className="text-[12px] text-[#4CAF80] font-medium flex items-center hover:text-[#1B5E3C] transition-colors">
            Statements <ArrowUpRight size={14} className="ml-1" />
          </Link>
        </CardHeader>
        <CardContent className="pt-6">
          {debtors.length === 0 ? (
            <QuickInfoEmptyRow message="No outstanding balances." />
          ) : (
            <div className="flex flex-col gap-4">
              {debtors.map((debtor) => (
                <div key={debtor.clientId} className="flex items-center gap-4">
                  <span className="w-32 text-[13px] font-semibold text-gray-700 truncate">{debtor.name}</span>
                  <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={cn("h-full", barClass(debtorTone(debtor.balance, debtor.overdueBalance)))}
                      style={{ width: barWidth((debtor.balance / debtorPeak) * 100, 5) }}
                    ></div>
                  </div>
                  <span className="w-20 text-right font-mono font-bold text-[13px] text-[#0A2E1E]">
                    {fullMoney(debtor.balance)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Overdue list */}
      <Card className="rounded-xl border-[#D1EDE0] shadow-sm bg-white">
        <CardHeader className="pb-3 border-b border-gray-100 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-[#FF4757]" />
            <CardTitle className="text-[15px] font-bold text-[#0A2E1E]">Overdue invoices — collect today</CardTitle>
          </div>
          <Link href="/clients" className="text-[12px] text-[#4CAF80] font-medium flex items-center hover:text-[#1B5E3C] transition-colors">
            View contacts <ArrowUpRight size={14} className="ml-1" />
          </Link>
        </CardHeader>
        <CardContent className="pt-0 px-0">
          {overdueInvoices.length === 0 ? (
            <QuickInfoEmptyRow message="Nothing is past due." />
          ) : (
            <div className="flex flex-col divide-y divide-gray-100">
              {overdueInvoices.map((inv) => (
                <div key={inv.invoiceId} className="flex items-center justify-between p-4 hover:bg-[#F8FAFA] transition-colors">
                  <div className="flex items-center gap-4">
                    <span className="text-[12px] font-mono text-gray-500 w-10">#{inv.invoiceNumber}</span>
                    <div className="flex flex-col">
                      <span className="text-[13px] font-bold text-[#0A2E1E]">{inv.clientName}</span>
                      <span className="text-[11px] text-gray-500">
                        due {shortDate(inv.dueDate)} • {pluralize(inv.daysOverdue, "day", "days")} overdue
                        {inv.status === "partial" && " • partial payment received"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={cn("font-mono font-bold text-[14px]", textClass(invoiceStatusTone(inv.status)))}>
                      {fullMoney(inv.balance)}
                    </span>
                    <span className={cn("text-[10px] uppercase font-bold px-2 py-0.5 rounded tracking-wider w-16 text-center", badgeClass(invoiceStatusTone(inv.status)))}>
                      {inv.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
