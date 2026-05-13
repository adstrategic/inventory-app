"use client";

import { BarChart3 } from "lucide-react";
import { ComingSoon } from "@/components/shared/coming-soon";

export function QuickInfoContent() {
  return (
    <ComingSoon
      icon={BarChart3}
      title="Coming Soon"
      description="The Quick Info dashboard is under construction. Real-time KPIs, inventory, and financial summaries will be available here soon."
    />
  );
}
