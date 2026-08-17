"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Download,
  BarChart2,
  FileText,
  DollarSign,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";
import { billingDashboardApi } from "@/lib/api/billing-dashboard";
import { BillingFilterState, BillingInvoice } from "./billingTypes";
import {
  AnalyticsPanel,
  KPIStrip,
  SummaryBar,
  formatMoney,
} from "@/features/invoice-dashboard";

import { BillingFiltersBar } from "./BillingFiltersBar";
import { BillingTable } from "./BillingTable";
import { InvoiceDetailSheet } from "./InvoiceDetailSheet";

export default function BillingDashboard() {
  const [filters, setFilters] = useState<BillingFilterState>({
    search: "",
    status: "All",
    client: "All",
    vendor: "All",
    dateFrom: "",
    dateTo: ""
  });
  
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState<BillingInvoice | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<BillingInvoice[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 1,
  });
  const [kpis, setKpis] = useState({
    totalInvoices: 0,
    totalRevenue: 0,
    paidAmount: 0,
    outstandingAmount: 0,
  });
  const [statusStats, setStatusStats] = useState({
    paid: 0,
    pending: 0,
    overdue: 0,
  });
  const [methodStats, setMethodStats] = useState<{ method: string; amount: number }[]>([]);
  const [monthlyData, setMonthlyData] = useState<{ month: string; revenue: number; paid: number }[]>([]);
  const [uniqueClients, setUniqueClients] = useState<string[]>([]);
  const [uniqueVendors, setUniqueVendors] = useState<string[]>([]);

  useEffect(() => {
    setPage(1);
  }, [
    filters.search,
    filters.status,
    filters.client,
    filters.vendor,
    filters.dateFrom,
    filters.dateTo,
  ]);

  useEffect(() => {
    let alive = true;
    setLoading(true);

    billingDashboardApi
      .getDashboard({
        page,
        pageSize: 10,
        search: filters.search,
        status: filters.status,
        client: filters.client,
        vendor: filters.vendor,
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
        setUniqueClients(response.filterOptions.clients);
        setUniqueVendors(response.filterOptions.vendors);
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

  const filteredInvoices = useMemo(() => rows, [rows]);

  const kpiCards = useMemo(
    () => [
      {
        id: "total-inv",
        title: "Total Invoices",
        value: kpis.totalInvoices.toString(),
        subtext: "All time invoices",
        icon: <FileText size={20} color="#2C8555" />,
        valueColor: "text-[#0A2E1E]",
        tooltip: "Total number of invoices issued in the system.",
      },
      {
        id: "total-rev",
        title: "Total Revenue",
        value: formatMoney(kpis.totalRevenue),
        subtext: "Total billed amount",
        icon: <DollarSign size={20} color="#4CAF80" />,
        valueColor: "text-[#4CAF80]",
        tooltip: "Sum of all invoice amounts before tax.",
      },
      {
        id: "paid-amt",
        title: "Paid Amount",
        value: formatMoney(kpis.paidAmount),
        subtext: "Collected payments",
        icon: <CheckCircle size={20} color="#4CAF80" />,
        valueColor: "text-[#4CAF80]",
        tooltip: "Total amount actually collected from all invoices.",
      },
      {
        id: "out-amt",
        title: "Outstanding",
        value: formatMoney(kpis.outstandingAmount),
        subtext: "Pending + Overdue",
        icon: <AlertCircle size={20} color="#FF4757" />,
        valueColor: "text-[#FF4757]",
        tooltip:
          "Total Revenue minus Paid Amount. Includes pending and overdue invoices.",
      },
    ],
    [kpis],
  );

  // The shared chart speaks `billed`; the receivables API sends `revenue`.
  const seriesData = useMemo(
    () =>
      monthlyData.map(({ month, revenue, paid }) => ({
        month,
        billed: revenue,
        paid,
      })),
    [monthlyData],
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFA] font-sans">
      
      {/* ZONA A: Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 py-5 px-6 border-b border-[#D1EDE0] bg-[#F8FAFA]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[22px] font-semibold text-[#0A2E1E]">Billing Consultation</h1>
            <FeatureTutorialButtons feature="billingConsultation" />
          </div>
          <p className="text-[13px] text-gray-500">Comprehensive billing records and payment analytics</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button 
            variant="outline" 
            onClick={() => setShowAnalytics(!showAnalytics)} 
            className={`h-9 px-4 border-[#1B5E3C] transition-colors flex items-center gap-2 ${showAnalytics ? 'bg-[#1B5E3C] text-white hover:bg-[#2C8555] hover:text-white' : 'text-[#1B5E3C] hover:bg-[#EBF5F0]'}`}
          >
            <BarChart2 size={16} /> <span className="text-[13px] font-medium">Analytics</span>
          </Button>
          <Button variant="outline" className="h-9 px-4 border-[#D1EDE0] text-[#0A2E1E] flex items-center gap-2 hover:bg-[#EBF5F0]">
            <Download size={14} /> <span className="text-[13px]">Export Report</span>
          </Button>
        </div>
      </div>

      <main className="flex-1 p-6 flex flex-col gap-6 max-w-[1600px] mx-auto w-full mb-10">
        
        {/* ZONA B: KPI Strip */}
        <KPIStrip cards={kpiCards} />

        {/* ZONA D: Analytics Panel (Toggle) */}
        {showAnalytics && (
          <AnalyticsPanel
            monthlyData={seriesData}
            statusStats={statusStats}
            methodData={methodStats}
            titles={{
              series: "Revenue Over Time",
              status: "Status Distribution",
              method: "Revenue by Payment Method",
            }}
            seriesLabel="Revenue"
          />
        )}

        {/* ZONA C: Billing Records */}
        <div className="flex flex-col flex-1 animate-in slide-in-from-bottom-4 fade-in duration-300">
          <h2 className="text-[14px] font-semibold text-[#0A2E1E] mb-3">Billing Records</h2>
          <BillingFiltersBar
            filters={filters}
            setFilters={setFilters}
            uniqueClients={uniqueClients}
            uniqueVendors={uniqueVendors}
          />
          {loading ? (
            <div className="bg-white border border-[#D1EDE0] rounded-b-xl p-8 text-center text-sm text-gray-500">
              Loading billing data...
            </div>
          ) : (
            <BillingTable
              invoices={filteredInvoices}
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
          {
            label: "Total Revenue USD",
            value: formatMoney(kpis.totalRevenue),
          },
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
      <InvoiceDetailSheet 
        invoice={activeInvoice} 
        onClose={() => setActiveInvoice(null)} 
      />

    </div>
  );
}
