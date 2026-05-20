import React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { KPIMetric } from "./types";
import { TrendingUp, TrendingDown, Minus, CircleHelp } from "lucide-react";

interface KPICardProps {
  metric: KPIMetric;
  delay?: number;
}

export function KPICard({ metric, delay = 0 }: KPICardProps) {
  const isPositive = metric.delta > 0;
  const isNegative = metric.delta < 0;
  
  return (
    <Card
      className={cn(
        "relative overflow-visible border-[#D1EDE0] rounded-xl border-l-[4px] border-l-[#1B5E3C]",
        metric.cardBg || "bg-white",
        "shadow-sm transition-all duration-300",
        "hover:shadow-[0_0_15px_rgba(27,94,60,0.25)] hover:border-[#1B5E3C] hover:-translate-y-1",
        "animate-in fade-in slide-in-from-bottom-4 fill-mode-both"
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <CardContent className="p-4 sm:p-6 flex flex-col justify-between h-full">
        <div className="flex justify-between items-start gap-2 mb-4">
          <span className="text-sm font-semibold text-gray-500 leading-snug pr-1">
            {metric.title}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <TooltipProvider delayDuration={100}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    className="rounded-full p-0.5 text-gray-400 hover:text-[#16A5AD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A5AD]/40"
                    aria-label={`About ${metric.title}`}
                  >
                    <CircleHelp size={16} strokeWidth={2} />
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  align="end"
                  sideOffset={12}
                  collisionPadding={12}
                  className="z-[100] bg-[#16A5AD] text-white text-xs leading-relaxed rounded-lg px-3 py-2.5 shadow-xl border-none max-w-[260px]"
                >
                  {metric.tooltip}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <div className={cn("p-1", metric.iconColor || "text-[#1B5E3C]")}>
              <metric.icon size={20} strokeWidth={2} />
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold tracking-tight text-[#0A2E1E]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
              {metric.value}
            </span>
            {metric.unit && <span className="text-gray-500 text-sm font-medium">{metric.unit}</span>}
          </div>

          <div
            className={cn(
              "flex items-center text-xs mt-2 font-medium",
              isPositive ? "text-[#4CAF80]" : isNegative ? "text-[#FF4757]" : "text-gray-500"
            )}
          >
            {isPositive ? (
              <TrendingUp size={14} className="mr-1" />
            ) : isNegative ? (
              <TrendingDown size={14} className="mr-1" />
            ) : (
              <Minus size={14} className="mr-1" />
            )}
            <span>
              {isPositive ? "+" : ""}
              {metric.delta}%
            </span>
            <span className="text-gray-400 ml-1 font-normal">vs last period</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
