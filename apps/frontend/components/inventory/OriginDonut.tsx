"use client";

import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  Legend,
} from "recharts";
import { InventoryItem } from "./types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

// Brand colors for the 3 countries
const COLORS = {
  Colombia: "#1B5E3C",
  Mexico: "#4CAF80",
  USA: "#A8E6C3",
};

interface OriginDonutProps {
  data: InventoryItem[];
  onCountryClick: (country: string) => void;
}

export function OriginDonut({ data, onCountryClick }: OriginDonutProps) {
  const chartData = useMemo(() => {
    const agg = data.reduce(
      (acc, item) => {
        acc[item.countryOfOrigin] =
          (acc[item.countryOfOrigin] || 0) + item.stock;
        return acc;
      },
      {} as Record<string, number>,
    );

    return Object.keys(agg)
      .map((key) => ({
        name: key,
        value: agg[key],
      }))
      .sort((a, b) => b.value - a.value); // sort descending
  }, [data]);

  const totalStock = chartData.reduce((sum, entry) => sum + entry.value, 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      const percentage =
        totalStock > 0 ? ((data.value / totalStock) * 100).toFixed(1) : 0;
      return (
        <div className="bg-white p-3 border border-[#D1EDE0] rounded-lg shadow-sm text-sm">
          <p className="font-bold text-[#0A2E1E] flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{
                backgroundColor:
                  data.payload.fill ||
                  COLORS[data.payload.name as keyof typeof COLORS],
              }}
            />
            {data.name}
          </p>
          <p className="text-gray-700 mt-1">
            <span className="font-mono text-[#1B5E3C] font-semibold">
              {data.value.toLocaleString()}
            </span>{" "}
            ({percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  const renderLegend = (props: any) => {
    const { payload } = props;
    return (
      <ul className="flex justify-center gap-4 text-sm mt-4">
        {payload.map((entry: any, index: number) => {
          const percentage =
            totalStock > 0
              ? ((entry.payload.value / totalStock) * 100).toFixed(1)
              : 0;
          return (
            <li
              key={`item-${index}`}
              className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => onCountryClick(entry.value)}
            >
              <span
                className="w-3 h-3 rounded-full block"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-gray-700 font-medium">{entry.value}</span>
              <span className="text-[#1B5E3C] font-medium">
                {entry.payload.value.toLocaleString()}
              </span>
              <span className="text-gray-400">({percentage}%)</span>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <Card className="h-[380px] flex flex-col pt-2 shadow-sm border-[#D1EDE0] bg-[#EBF5F0] rounded-xl transition-all duration-300 hover:shadow-[0_0_15px_rgba(27,94,60,0.25)] hover:border-[#1B5E3C]">
      <CardHeader className="pb-0">
        <CardTitle className="text-base font-semibold text-[#0A2E1E]">
          Inventario por país
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 relative mt-4">
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
          <span
            className="text-2xl font-bold text-[#0A2E1E]"
            style={{ fontFamily: '"JetBrains Mono", monospace' }}
          >
            {totalStock.toLocaleString()}
          </span>
          <span className="text-[11px] text-gray-500 uppercase tracking-wider">
            total
          </span>
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="45%"
              innerRadius={70}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
              onClick={(entry) => onCountryClick(entry.name)}
              className="cursor-pointer outline-none"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[entry.name as keyof typeof COLORS] || "#cccccc"}
                />
              ))}
            </Pie>
            <RechartsTooltip content={<CustomTooltip />} />
            <Legend content={renderLegend} verticalAlign="bottom" height={36} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
