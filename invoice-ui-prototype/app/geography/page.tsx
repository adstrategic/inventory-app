import { LayoutWrapper } from "@/components/layout-wrapper";
import { getQueryClient } from "../get-query-client";
import proveedoresApi, { useProveedoresQueries } from "@/lib/api/proveedores";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { GeographyContent } from "@/components/geography-content";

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
      <GeographyContent />
    </LayoutWrapper>
  );
}
