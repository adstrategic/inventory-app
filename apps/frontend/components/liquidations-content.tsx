"use client";

import { FileText } from "lucide-react";
import { ComingSoon } from "@/components/shared/coming-soon";

export function LiquidationsContent() {
  return (
    <ComingSoon
      icon={FileText}
      title="Coming Soon"
      description="Liquidations management is under construction. Create, review, and process liquidation documents all in one place."
    />
  );
}
