"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDebitNotes } from "../hooks/useDebitNotes";
import { DebitNoteTable } from "./DebitNoteTable";
import { DebitNoteFilter } from "./DebitNoteFilter";
import { ErrorBoundary } from "../../../components/error-boundary";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";
import { useDebouncedTableParams } from "@/hooks/useDebouncedTableParams";
import { useTabState } from "@/hooks/useTabState";

export function DebitNoteContent() {
  const { currentPage, setPage, debouncedSearch, searchTerm, setSearch } =
    useDebouncedTableParams();

  const { selectedTab, setTab } = useTabState({
    defaultValue: "todos",
    resetPaginationOnChange: true,
  });

  // Query para obtener debit notes
  const { data, isLoading, error } = useDebitNotes({
    page: currentPage,
    search: debouncedSearch || undefined,
  });

  if (error) {
    return <ErrorBoundary error={error} entityName="Debit Notes" />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">Debit Notes</h1>
            <FeatureTutorialButtons feature="creditAndDebitNotes" />
          </div>
          <p className="text-sm text-muted-foreground">
            Manage debit notes and additional charges
          </p>
        </div>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <DebitNoteFilter searchTerm={searchTerm} onSearchChange={setSearch} />
        </CardHeader>

        <CardContent className="p-0">
          <Tabs defaultValue="todos" className="w-full" onValueChange={setTab}>
            <div className="border-b px-4">
              <TabsList className="bg-transparent">
                <TabsTrigger
                  value="todos"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:shadow-none rounded-none"
                >
                  All
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="todos" className="p-0">
              <DebitNoteTable
                debitNotes={data?.data || []}
                isLoading={isLoading}
                currentPage={currentPage}
                totalPages={data?.pagination.totalPages || 1}
                totalItems={data?.pagination.totalItems || 0}
                onPageChange={setPage}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
