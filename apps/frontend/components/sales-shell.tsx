"use client";

import { TrendingUp } from "lucide-react";
import { ComingSoon } from "@/components/shared/coming-soon";

export function SalesShell() {
  return (
    <ComingSoon
      icon={TrendingUp}
      title="Coming Soon"
      description="The Sales module is under construction. Monitor revenue, track deals, and analyze performance across all your markets."
    />
  );
}
