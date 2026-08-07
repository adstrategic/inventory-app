"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { QuickInfoOverview } from "./QuickInfoOverview";
import { QuickInfoReceivables } from "./QuickInfoReceivables";
import { QuickInfoPayables } from "./QuickInfoPayables";
import { QuickInfoInventory } from "./QuickInfoInventory";
import { QuickInfoSalesIntel } from "./QuickInfoSalesIntel";

type TabKey = "overview" | "receivables" | "payables" | "inventory" | "sales";

export default function QuickInfoDashboard() {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");

  const tabs: { key: TabKey; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "receivables", label: "Receivables" },
    { key: "payables", label: "Payables" },
    { key: "inventory", label: "Inventory" },
    { key: "sales", label: "Sales intel" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFA] font-sans">
      
      {/* ZONA A: Header */}
      <header className="flex flex-col bg-white border-b border-[#D1EDE0] pt-6 px-6">
        <div className="flex flex-col mb-6">
          <h1 className="text-[22px] font-semibold text-[#0A2E1E] tracking-tight">Quick Info</h1>
          <h2 className="text-[13px] text-gray-500">Executive dashboard & action center</h2>
        </div>
        
        {/* Tab Navigation */}
        <div className="flex gap-8 overflow-x-auto custom-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "pb-3 text-[14px] font-bold whitespace-nowrap transition-colors relative",
                activeTab === tab.key ? "text-[#1B5E3C]" : "text-gray-500 hover:text-gray-800"
              )}
            >
              {tab.label}
              {activeTab === tab.key && (
                <div className="absolute bottom-0 left-0 w-full h-[3px] bg-[#4CAF80] rounded-t-sm" />
              )}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1600px] mx-auto p-6 flex flex-col">
        {activeTab === "overview" && <QuickInfoOverview />}
        {activeTab === "receivables" && <QuickInfoReceivables />}
        {activeTab === "payables" && <QuickInfoPayables />}
        {activeTab === "inventory" && <QuickInfoInventory />}
        {activeTab === "sales" && <QuickInfoSalesIntel />}
      </main>

    </div>
  );
}
