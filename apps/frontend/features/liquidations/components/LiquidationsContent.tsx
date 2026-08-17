"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ErrorBoundary } from "@/components/error-boundary";
import { useDebouncedTableParams } from "@/hooks/useDebouncedTableParams";
import { useLiquidationOrders } from "../hooks/useLiquidations";
import { LiquidationsTable } from "./LiquidationsTable";
import { LiquidationFilter } from "./LiquidationFilter";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";

export function LiquidationsContent() {
  const { currentPage, setPage, debouncedSearch, searchTerm, setSearch } =
    useDebouncedTableParams();

  const { data, error, isFetching } = useLiquidationOrders({
    page: currentPage,
    search: debouncedSearch || undefined,
  });

  if (error) {
    return <ErrorBoundary error={error} entityName="Liquidations" />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold">Liquidations</h1>
          <FeatureTutorialButtons feature="liquidations" />
        </div>
        <p className="text-sm text-muted-foreground">
          Settle a lot: what it cost, what it sold for, and the balance
        </p>
      </div>

      <Card>
        <CardHeader className="p-4">
          <LiquidationFilter
            searchTerm={searchTerm}
            onSearchChange={setSearch}
          />
        </CardHeader>
        <CardContent className="p-0">
          <LiquidationsTable
            purchaseOrders={data?.data || []}
            isLoading={isFetching}
            currentPage={currentPage}
            totalPages={data?.pagination.totalPages || 1}
            totalItems={data?.pagination.totalItems || 0}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>
    </div>
  );
}
