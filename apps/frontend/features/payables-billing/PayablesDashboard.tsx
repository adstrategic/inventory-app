"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart2,
  FileText,
  DollarSign,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";
import {
  AnalyticsPanel,
  KPIStrip,
  SummaryBar,
  formatMoney,
} from "@/features/invoice-dashboard";
import { payablesDashboardApi } from "./services/payables-dashboard-api";
import {
  PayableInvoiceRow,
  PayablesFilterState,
  PayablesMonthlyPoint,
  PayablePaymentMethod,
} from "./payablesTypes";

import { PayablesFiltersBar } from "./PayablesFiltersBar";
import { PayablesTable } from "./PayablesTable";
import { PayableInvoiceDetailSheet } from "./PayableInvoiceDetailSheet";

export default function PayablesDashboard() {
  const [filters, setFilters] = useState<PayablesFilterState>({
    search: "",
    status: "All",
    supplier: "All",
    purchaseOrderType: "All",
    dateFrom: "",
    dateTo: "",
  });

  const [showAnalytics, setShowAnalytics] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState<PayableInvoiceRow | null>(
    null,
  );
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<PayableInvoiceRow[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 1,
  });
  const [kpis, setKpis] = useState({
    totalInvoices: 0,
    totalPayable: 0,
    paidAmount: 0,
    outstandingAmount: 0,
  });
  const [statusStats, setStatusStats] = useState({
    paid: 0,
    pending: 0,
    overdue: 0,
  });
  const [methodStats, setMethodStats] = useState<
    { method: PayablePaymentMethod; amount: number }[]
  >([]);
  const [monthlyData, setMonthlyData] = useState<PayablesMonthlyPoint[]>([]);
  const [uniqueSuppliers, setUniqueSuppliers] = useState<string[]>([]);

  useEffect(() => {
    setPage(1);
  }, [
    filters.search,
    filters.status,
    filters.supplier,
    filters.purchaseOrderType,
    filters.dateFrom,
    filters.dateTo,
  ]);

  useEffect(() => {
    let alive = true;
    setLoading(true);

    payablesDashboardApi
      .getDashboard({
        page,
        pageSize: 10,
        search: filters.search,
        status: filters.status,
        supplier: filters.supplier,
        purchaseOrderType: filters.purchaseOrderType,
        dateFrom: filters.dateFrom || undefined,
        dateTo: filters.dateTo || undefined,
      })
      .then((response) => {
        if (!alive) return;
        setRows(response.rows);
        setPagination(response.pagination);
        setKpis(response.kpis);
        setStatusStats(response.statusStats);
        setMethodStats(response.methodData);
        setMonthlyData(response.monthlyData);
        setUniqueSuppliers(response.filterOptions.suppliers);
      })
      .catch(() => {
        if (!alive) return;
        setRows([]);
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [filters, page]);

  const kpiCards = useMemo(
    () => [
      {
        id: "total-inv",
        title: "Total Invoices",
        value: kpis.totalInvoices.toString(),
        subtext: "Supplier invoices",
        icon: <FileText size={20} color="#2C8555" />,
        valueColor: "text-[#0A2E1E]",
        tooltip:
          "Number of payable invoices matching the current filters. Voided invoices are excluded.",
      },
      {
        id: "total-payable",
        title: "Total Payable",
        value: formatMoney(kpis.totalPayable),
        subtext: "Total invoiced by suppliers",
        icon: <DollarSign size={20} color="#4CAF80" />,
        valueColor: "text-[#4CAF80]",
        tooltip: "Sum of all payable invoice amounts before tax.",
      },
      {
        id: "paid-amt",
        title: "Paid",
        value: formatMoney(kpis.paidAmount),
        subtext: "Settled with suppliers",
        icon: <CheckCircle size={20} color="#4CAF80" />,
        valueColor: "text-[#4CAF80]",
        tooltip: "Total already paid out against these invoices.",
      },
      {
        id: "out-amt",
        title: "Outstanding",
        value: formatMoney(kpis.outstandingAmount),
        subtext: "Pending + Overdue",
        icon: <AlertCircle size={20} color="#FF4757" />,
        valueColor: "text-[#FF4757]",
        tooltip:
          "Total Payable minus Paid — what is still owed to suppliers, including overdue invoices.",
      },
    ],
    [kpis],
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFA] font-sans">
      {/* ZONA A: Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 py-5 px-6 border-b border-[#D1EDE0] bg-[#F8FAFA]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[22px] font-semibold text-[#0A2E1E]">
              Payables Consultation
            </h1>
            <FeatureTutorialButtons feature="payableAccounts" />
          </div>
          <p className="text-[13px] text-gray-500">
            Supplier invoices, balances and payment analytics
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            onClick={() => setShowAnalytics(!showAnalytics)}
            className={`h-9 px-4 border-[#1B5E3C] transition-colors flex items-center gap-2 ${showAnalytics ? "bg-[#1B5E3C] text-white hover:bg-[#2C8555] hover:text-white" : "text-[#1B5E3C] hover:bg-[#EBF5F0]"}`}
          >
            <BarChart2 size={16} />{" "}
            <span className="text-[13px] font-medium">Analytics</span>
          </Button>
        </div>
      </div>

      <main className="flex-1 p-6 flex flex-col gap-6 max-w-[1600px] mx-auto w-full mb-10">
        {/* ZONA B: KPI Strip */}
        <KPIStrip cards={kpiCards} />

        {/* ZONA D: Analytics Panel (Toggle) */}
        {showAnalytics && (
          <AnalyticsPanel
            monthlyData={monthlyData}
            statusStats={statusStats}
            methodData={methodStats}
            titles={{
              series: "Payables Over Time",
              status: "Status Distribution",
              method: "Payments by Method",
            }}
            seriesLabel="Billed"
          />
        )}

        {/* ZONA C: Payable Records */}
        <div className="flex flex-col flex-1 animate-in slide-in-from-bottom-4 fade-in duration-300">
          <h2 className="text-[14px] font-semibold text-[#0A2E1E] mb-3">
            Payable Invoices
          </h2>
          <PayablesFiltersBar
            filters={filters}
            setFilters={setFilters}
            uniqueSuppliers={uniqueSuppliers}
          />
          {loading ? (
            <div className="bg-white border border-[#D1EDE0] rounded-b-xl p-8 text-center text-sm text-gray-500">
              Loading payables data...
            </div>
          ) : (
            <PayablesTable
              invoices={rows}
              onViewInvoice={setActiveInvoice}
              page={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.totalItems}
              onPageChange={setPage}
            />
          )}
        </div>
      </main>

      {/* ZONA E: Floating Summary Bar */}
      <SummaryBar
        items={[
          { label: "Total Invoices", value: kpis.totalInvoices.toString() },
          { label: "Total Payable USD", value: formatMoney(kpis.totalPayable) },
          {
            label: "Paid USD",
            value: formatMoney(kpis.paidAmount),
            valueColor: "text-[#4CAF80]",
          },
          {
            label: "Outstanding USD",
            value: formatMoney(kpis.outstandingAmount),
            valueColor: "text-[#FF4757]",
          },
        ]}
      />

      {/* Detail Right Drawer */}
      <PayableInvoiceDetailSheet
        invoice={activeInvoice}
        onClose={() => setActiveInvoice(null)}
      />
    </div>
  );
}
