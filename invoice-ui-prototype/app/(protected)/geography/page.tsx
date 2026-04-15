import { LayoutWrapper } from "@/components/layout-wrapper";
import { getQueryClient } from "../get-query-client";
import proveedoresApi, { useProveedoresQueries } from "@/lib/api/proveedores";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { GeographyContent } from "@/components/geography-content";
import { Suspense } from "react";
import { SuspenseFallback } from "@/components/loading-component";

interface Props {
  searchParams: {
    page?: string;
    search?: string;
    limit?: string;
  };
}

export default async function ProveedoresPage() {
  return (
    <LayoutWrapper pageTitle="Geography">
      <Suspense fallback={<SuspenseFallback />}>
        <GeographyContent />
      </Suspense>
    </LayoutWrapper>
  );
}
