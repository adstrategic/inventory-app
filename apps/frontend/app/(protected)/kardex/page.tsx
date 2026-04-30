import KardexDashboard from "@/components/kardex/KardexDashboard";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { Suspense } from "react";

interface Props {
  searchParams: {
    page?: string;
    search?: string;
    limit?: string;
  };
}

export default async function KardexPage() {
  return (
    <LayoutWrapper pageTitle="Kardex">
      <Suspense fallback={<SuspenseFallback />}>
        <KardexDashboard />
      </Suspense>
    </LayoutWrapper>
  );
}
