import { LayoutWrapper } from "@/components/layout-wrapper";
import { ProveedoresContent } from "@/components/suppliers/proveedores-content";
import { getQueryClient } from "../get-query-client";
import proveedoresApi, { useProveedoresQueries } from "@/lib/api/proveedores";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

interface Props {
  searchParams: {
    page?: string;
    search?: string;
    limit?: string;
  };
}

export default async function ProveedoresPage() {
  // const queries = useProveedoresQueries();
  // const queryClient = getQueryClient();

  // // Espera a que searchParams se resuelva si es una promesa
  // const resolvedSearchParams = await searchParams;

  // Parsear parámetros
  // const params = {
  //   page: parseInt(resolvedSearchParams.searchParams.page || "1"),
  //   limit: parseInt(resolvedSearchParams.searchParams.limit || "10"),
  //   search: resolvedSearchParams.searchParams.search || undefined,
  // };

  // await queryClient.prefetchQuery({
  //   queryKey: queries.keys.list(params),
  //   queryFn: () => proveedoresApi.obtenerProveedores(params),
  // });

  return (
    // <HydrationBoundary state={dehydrate(queryClient)}>
    <LayoutWrapper pageTitle="Suppliers">
      <ProveedoresContent />
    </LayoutWrapper>
    // </HydrationBoundary>
  );
}
