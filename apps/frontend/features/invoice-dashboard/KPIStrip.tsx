"use client";

import React from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { KpiCard } from "./types";
import { MONO_FONT_STYLE } from "./formatters";

/** Four-up KPI card strip. Callers decide the cards; this owns the styling. */
export function KPIStrip({ cards }: { cards: KpiCard[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
      <TooltipProvider delayDuration={200}>
        {cards.map((kpi) => (
          <Tooltip key={kpi.id}>
            <TooltipTrigger asChild>
              <div className="bg-[#EBF5F0] border border-[#D1EDE0] border-l-[4px] border-l-[#1B5E3C] rounded-xl p-5 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_0_15px_rgba(27,94,60,0.25)] hover:border-[#1B5E3C] hover:-translate-y-1 cursor-default min-h-[120px]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12px] uppercase tracking-wider text-gray-600 font-medium">
                    {kpi.title}
                  </span>
                  {kpi.icon}
                </div>

                <div>
                  <div
                    className={`text-[28px] font-bold leading-none mb-1 ${kpi.valueColor}`}
                    style={MONO_FONT_STYLE}
                  >
                    {kpi.value}
                  </div>
                  <div className="text-[11px] font-medium text-gray-600">
                    {kpi.subtext}
                  </div>
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent
              sideOffset={5}
              className="bg-[#16A5AD] text-white text-xs border-none px-3 py-2 z-[100]"
            >
              {kpi.tooltip}
            </TooltipContent>
          </Tooltip>
        ))}
      </TooltipProvider>
    </div>
  );
}
