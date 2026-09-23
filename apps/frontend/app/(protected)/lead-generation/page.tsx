"use client";

import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { LeadGenerationContent } from "@/features/lead-generation";
import { Suspense } from "react";

export default function LeadGenerationPage() {
  return (
    <LayoutWrapper pageTitle="Lead Generation">
      <Suspense fallback={<SuspenseFallback />}>
        <LeadGenerationContent />
      </Suspense>
    </LayoutWrapper>
  );
}
