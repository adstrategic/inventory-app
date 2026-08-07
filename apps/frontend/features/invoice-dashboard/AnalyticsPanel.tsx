"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ComposedChart,
  Line,
  PieChart,
  Pie,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type {
  MonthlySeriesPoint,
  PaymentMethodSlice,
  StatusStats,
} from "./types";
import { MONO_FONT_STYLE } from "./formatters";

const CARD_CLASSES =
  "h-[260px] flex flex-col pt-2 shadow-sm border-[#D1EDE0] bg-white rounded-xl transition-all hover:shadow-[0_0_15px_rgba(27,94,60,0.25)] hover:border-[#1B5E3C]";

// 1. Billed vs paid over time (Composed Chart)
function SeriesChart({
  data,
  title,
  seriesLabel,
}: {
  data: MonthlySeriesPoint[];
  title: string;
  seriesLabel: string;
}) {
  return (
    <Card className={CARD_CLASSES}>
      <CardHeader className="pb-0 flex-row justify-between items-center z-10">
        <CardTitle className="text-[13px] font-semibold text-[#0A2E1E]">
          {title}
        </CardTitle>
        <div className="flex items-center gap-3 text-[10px] font-medium text-gray-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-[#4CAF80] rounded-sm"></span>
            {seriesLabel}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-[#1B5E3C]"></span>Paid
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 mt-2 pb-2 px-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#EBF5F0"
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: "#6B7280" }}
              dy={5}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: "#6B7280", ...MONO_FONT_STYLE }}
              tickFormatter={(val) => `$${val / 1000}k`}
            />
            <Tooltip
              cursor={{ fill: "rgba(27, 94, 60, 0.05)" }}
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-[#0A2E1E] text-white p-3 rounded-lg shadow-xl text-[12px] border border-[#1B5E3C]">
                      <div className="font-medium mb-1 text-[#4CAF80] uppercase tracking-wider">
                        {label}
                      </div>
                      <div className="space-y-1 font-mono">
                        <div className="flex justify-between gap-4">
                          <span>{seriesLabel}:</span>
                          <span>${payload[0].value?.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between gap-4 text-[#1B5E3C] font-bold">
                          <span>Paid:</span>
                          <span>${payload[1]?.value?.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar
              dataKey="billed"
              fill="#4CAF80"
              radius={[2, 2, 0, 0]}
              maxBarSize={30}
            />
            <Line
              type="monotone"
              dataKey="paid"
              stroke="#1B5E3C"
              strokeWidth={2}
              dot={{ r: 3, fill: "#1B5E3C" }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

// 2. Status Distribution (Donut)
function StatusDonut({
  stats,
  title,
}: {
  stats: StatusStats;
  title: string;
}) {
  const data = [
    { name: "Paid", value: stats.paid, color: "#4CAF80" },
    { name: "Pending", value: stats.pending, color: "#A8E6C3" },
    { name: "Overdue", value: stats.overdue, color: "#FF4757" },
  ].filter((d) => d.value > 0);
  const total = data.reduce((a, c) => a + c.value, 0);

  return (
    <Card className={CARD_CLASSES}>
      <CardHeader className="pb-0">
        <CardTitle className="text-[13px] font-semibold text-[#0A2E1E]">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 relative flex flex-col mt-0">
        <div className="absolute inset-0 top-0 bottom-[30px] flex flex-col items-center justify-center pointer-events-none z-10">
          <span className="text-[20px] font-bold text-[#0A2E1E] font-mono">
            {total}
          </span>
          <span className="text-[10px] text-gray-600 uppercase tracking-wider">
            invoices
          </span>
        </div>
        <div className="flex-1 relative min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                stroke="none"
                label={false}
                labelLine={false}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-[#0A2E1E] text-white px-3 py-2 rounded shadow-xl text-[12px] border border-[#1B5E3C]">
                        <div className="font-medium text-[#4CAF80] uppercase tracking-wider mb-1">
                          {payload[0].name}
                        </div>
                        <div className="font-bold font-mono">
                          {payload[0].value}{" "}
                          <span className="text-gray-400 font-sans text-[10px] ml-1">
                            (
                            {((Number(payload[0].value) / total) * 100).toFixed(
                              1,
                            )}
                            %)
                          </span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[10px] mb-2">
          {data.map((entry, index) => (
            <li key={`legend-${index}`} className="flex items-center gap-1">
              <span
                className="w-2 h-2 rounded-sm"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-gray-600 font-medium">
                {entry.name}{" "}
                <span className="text-gray-400 font-mono ml-0.5">
                  {entry.value}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

// 3. Amount by payment method (Horizontal Bar)
function PaymentMethodBar({
  data,
  title,
}: {
  data: PaymentMethodSlice[];
  title: string;
}) {
  const sorted = [...data]
    .sort((a, b) => a.amount - b.amount)
    .filter((d) => d.amount > 0);
  return (
    <Card className={CARD_CLASSES}>
      <CardHeader className="pb-0">
        <CardTitle className="text-[13px] font-semibold text-[#0A2E1E]">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 relative mt-2 pb-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={sorted}
            layout="vertical"
            margin={{ top: 0, right: 30, left: 10, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              horizontal={true}
              vertical={false}
              stroke="#EBF5F0"
            />
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="method"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: "#0A2E1E", fontWeight: 500 }}
              width={80}
            />
            <Tooltip
              cursor={{ fill: "rgba(27, 94, 60, 0.05)" }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-[#0A2E1E] text-white p-2 rounded-lg shadow-xl text-[11px] border border-[#1B5E3C]">
                      <div className="font-medium text-[#4CAF80] uppercase tracking-wider mb-1">
                        {payload[0].payload.method}
                      </div>
                      <div className="font-bold font-mono">
                        ${payload[0].value?.toLocaleString()}
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={16}>
              {sorted.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill="#4CAF80"
                  className="hover:fill-[#1B5E3C] transition-colors"
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

interface AnalyticsPanelProps {
  monthlyData: MonthlySeriesPoint[];
  statusStats: StatusStats;
  methodData: PaymentMethodSlice[];
  /** Card headings — each dashboard names its own money. */
  titles: { series: string; status: string; method: string };
  /** Legend/tooltip label for the billed series ("Revenue", "Billed", …). */
  seriesLabel: string;
}

export function AnalyticsPanel({
  monthlyData,
  statusStats,
  methodData,
  titles,
  seriesLabel,
}: AnalyticsPanelProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-top-4 fade-in duration-300">
      <SeriesChart
        data={monthlyData}
        title={titles.series}
        seriesLabel={seriesLabel}
      />
      <StatusDonut stats={statusStats} title={titles.status} />
      <PaymentMethodBar data={methodData} title={titles.method} />
    </div>
  );
}
