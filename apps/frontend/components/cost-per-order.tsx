"use client";

import { ShoppingCart } from "lucide-react";
import { ComingSoon } from "@/components/shared/coming-soon";

export function CostPerOrderContent() {
  return (
    <ComingSoon
      icon={ShoppingCart}
      title="Coming Soon"
      description="Cost per order tracking is under construction. Analyze and break down costs associated with each order for better financial visibility."
    />
  );
}
