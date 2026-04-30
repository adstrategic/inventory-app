import React, { useMemo } from "react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  Legend 
} from "recharts";
import { InventoryItem } from "./types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { format, parseISO } from "date-fns";

const PRODUCT_COLORS = {
  "Limon Taiti 125gr": "#1B5E3C",
  "Limon Taiti 155gr": "#4CAF80",
  "Limon Taiti 175gr": "#A8E6C3",
  "Limon Mandarino 175gr": "#FFD93D", 
};

interface RotationChartProps {
  data: InventoryItem[];
}

export function RotationChart({ data }: RotationChartProps) {
  
  const chartData = useMemo(() => {
    const dateMap: Record<string, any> = {};
    const sortedData = [...data].sort((a, b) => new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime());

    sortedData.forEach(item => {
      if (!dateMap[item.purchaseDate]) {
        dateMap[item.purchaseDate] = { 
          date: item.purchaseDate, 
          displayDate: format(parseISO(item.purchaseDate), 'MMM yyyy') 
        };
      }
      if (!dateMap[item.purchaseDate][item.product]) {
        dateMap[item.purchaseDate][item.product] = item.dio;
        dateMap[item.purchaseDate][`${item.product}_stock`] = item.stock;
      }
    });

    return Object.values(dateMap);
  }, [data]);

  const existingProducts = useMemo(() => {
    const products = new Set<string>();
    data.forEach(d => products.add(d.product));
    return Array.from(products);
  }, [data]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-[#D1EDE0] rounded-lg shadow-sm text-sm min-w-[200px]">
          <p className="font-bold text-[#0A2E1E] mb-2 border-b border-gray-100 pb-1">{payload[0].payload.displayDate}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex flex-col mb-2 last:mb-0">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-gray-700 font-medium">{entry.name}</span>
              </div>
              <div className="pl-4 flex justify-between gap-4 mt-1">
                <span className="text-gray-500">DIO: <span className="font-mono text-[#0A2E1E] font-semibold">{entry.value}</span> d</span>
                <span className="text-gray-500">Stock: <span className="font-mono text-[#1B5E3C]">{entry.payload[`${entry.name}_stock`]}</span> kg</span>
              </div>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="h-[380px] flex flex-col pt-2 shadow-sm border-[#D1EDE0] bg-white rounded-xl transition-all duration-300 hover:shadow-[0_0_15px_rgba(27,94,60,0.25)] hover:border-[#1B5E3C]">
      <CardHeader className="pb-0">
        <CardTitle className="text-base font-semibold text-[#0A2E1E]">Rotación de producto (DIO)</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis 
              dataKey="displayDate" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 12, fill: "#6B7280" }} 
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 12, fill: "#6B7280" }} 
              dx={-10}
            />
            <RechartsTooltip content={<CustomTooltip />} />
            <Legend 
              iconType="circle" 
              wrapperStyle={{ fontSize: '12px', color: '#6B7280', paddingTop: '10px' }}
            />
            
            {existingProducts.map(product => (
              <Area 
                key={product}
                type="monotone" 
                dataKey={product} 
                stroke={PRODUCT_COLORS[product as keyof typeof PRODUCT_COLORS] || "#ccc"} 
                fill={PRODUCT_COLORS[product as keyof typeof PRODUCT_COLORS] || "#ccc"}
                fillOpacity={0.08}
                strokeWidth={3}
                dot={{ r: 4, strokeWidth: 2, fill: "#fff" }}
                activeDot={{ r: 6, strokeWidth: 0 }}
                connectNulls
              />
            ))}
            
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
