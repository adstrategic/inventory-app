"use client";

import React from "react";
import type { SummaryItem } from "./types";
import { MONO_FONT_STYLE } from "./formatters";

/** Floating totals bar pinned to the bottom of a dashboard. */
export function SummaryBar({ items }: { items: SummaryItem[] }) {
  return (
    <div className="sticky bottom-6 z-20 mx-auto w-[90%] max-w-5xl bg-[#EBF5F0] border border-[#D1EDE0] rounded-2xl px-6 py-4 h-[78px] flex items-center justify-center shadow-lg transition-all duration-300 hover:shadow-[0_0_20px_rgba(27,94,60,0.3)] hover:border-[#1B5E3C] hover:-translate-y-1 mb-6">
      <div className="flex overflow-x-auto whitespace-nowrap overflow-y-hidden custom-scrollbar divide-x divide-[#D1EDE0] w-full pb-1">
        {items.map((item) => (
          <div key={item.label} className="flex-1 flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-wider text-gray-600 font-medium">
              {item.label}
            </span>
            <span
              className={`text-2xl font-bold ${item.valueColor ?? "text-[#0A2E1E]"}`}
              style={MONO_FONT_STYLE}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
