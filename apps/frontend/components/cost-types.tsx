"use client";

import { Tag } from "lucide-react";
import { ComingSoon } from "@/components/shared/coming-soon";

export function CostsTypeContent() {
  return (
    <ComingSoon
      icon={Tag}
      title="Coming Soon"
      description="Cost type configuration is under construction. Define and manage cost categories used across orders and operations."
    />
  );
}
