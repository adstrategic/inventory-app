"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { FacturasTable } from "./FacturasTable";
import { FacturasFilter } from "./FacturasFilter";
import { FacturasActions } from "./FacturasActions";
import { ErrorBoundary } from "@/components/error-boundary";
import { EntityDeleteModal } from "@/components/shared/entity-delete-modal";
import { RemindStatementDialog } from "./RemindStatementDialog";
import { DownloadStatementTestDialog } from "./DownloadStatementTestDialog";
import { useTabState } from "@/hooks/useTabState";
import { useDebouncedTableParams } from "@/hooks/useDebouncedTableParams";
import { useToast } from "@/hooks/use-toast";
import { useFacturas } from "../hooks/useFacturas";
import { useFacturaModal } from "../hooks/useFacturasModal";
import { useDateRangeParams } from "@/hooks/useDateRangeParams";
import { facturaApi, useFacturaQueries } from "../services/factura-api";
import { FeatureTutorialButtons } from "@/components/shared/feature-tutorial-buttons";
import { EstadoFactura } from "../types/server-types";

export function FacturasContent() {
  const [remindStatementOpen, setRemindStatementOpen] = useState(false);
  const [downloadStatementTestOpen, setDownloadStatementTestOpen] =
    useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  const reminderConfigKey = queries.keys.reminderConfig();
  const { data: reminderConfig, isLoading: isReminderConfigLoading } = useQuery(
    {
      queryKey: reminderConfigKey,
      queryFn: () => facturaApi.getReminderConfig(),
    },
  );

  type ReminderConfig = {
    statementRemindersEnabled: boolean;
    statementClientScope: "overdue" | "balance";
  };

  const updateReminderConfigMutation = useMutation({
    mutationFn: (patch: Partial<ReminderConfig>) =>
      facturaApi.updateReminderConfig(patch),
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: reminderConfigKey });
      const previous =
        queryClient.getQueryData<ReminderConfig>(reminderConfigKey);
      queryClient.setQueryData(reminderConfigKey, {
        ...previous,
        ...patch,
      });
      return { previous };
    },
    onError: (err, _patch, context) => {
      if (context?.previous) {
        queryClient.setQueryData(reminderConfigKey, context.previous);
      }
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update reminder settings.";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    },
    onSuccess: (data, patch) => {
      queryClient.setQueryData(reminderConfigKey, data);
      if (patch.statementRemindersEnabled !== undefined) {
        toast({
          title: data.statementRemindersEnabled
            ? "Auto reminders enabled"
            : "Auto reminders disabled",
          description: data.statementRemindersEnabled
            ? "Scheduled statement reminders will be sent automatically."
            : "Scheduled statement reminders will not be sent.",
        });
      }
      if (patch.statementClientScope !== undefined) {
        toast({
          title: "Statement recipients updated",
          description:
            data.statementClientScope === "balance"
              ? "Statements will be sent to all clients with an outstanding balance."
              : "Statements will be sent only to clients with at least one overdue invoice.",
        });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: reminderConfigKey });
    },
  });

  // URL parameter management hooks
  const { currentPage, setPage, debouncedSearch, searchTerm, setSearch } =
    useDebouncedTableParams();

  const { dateRange, dateFrom, dateTo, setDateRange } = useDateRangeParams();

  const { selectedTab, setTab } = useTabState({
    defaultValue: "all",
    resetPaginationOnChange: true,
  });

  // Dispatch order modal hook - handles delete and emit logic
  const facturaModal = useFacturaModal();

  // Lazy loading: Only execute query for the active tab
  // When switching tabs, the new query runs and previous data stays in cache
  const isAllTab = selectedTab === "all";
  const isActiveTab = selectedTab === "active";
  const isPaidTab = selectedTab === "paid";
  const isOverdueTab = selectedTab === "overdue";
  const isVoidedTab = selectedTab === "voided";

  const {
    data: allData,
    error: allError,
    isFetching: isFetchingAll,
  } = useFacturas({
    page: currentPage,
    search: debouncedSearch || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    enabled: isAllTab, // Only fetch when this tab is active
  });

  const {
    data: activeInvoiceData,
    error: activeInvoiceError,
    isFetching: isFetchingActiveInvoice,
  } = useFacturas({
    page: currentPage,
    estado: EstadoFactura.ACTIVE,
    search: debouncedSearch || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    enabled: isActiveTab, // Only fetch when this tab is active
  });

  const {
    data: paidInvoiceData,
    error: paidInvoiceError,
    isFetching: isFetchingPaidInvoice,
  } = useFacturas({
    page: currentPage,
    estado: EstadoFactura.PAID,
    search: debouncedSearch || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    enabled: isPaidTab, // Only fetch when this tab is active
  });

  const {
    data: overdueInvoiceData,
    error: overdueInvoiceError,
    isFetching: isFetchingOverdueInvoice,
  } = useFacturas({
    page: currentPage,
    estado: EstadoFactura.OVERDUE,
    search: debouncedSearch || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    enabled: isOverdueTab, // Only fetch when this tab is active
  });

  const {
    data: voidedInvoiceData,
    error: voidedInvoiceError,
    isFetching: isFetchingVoidedInvoice,
  } = useFacturas({
    page: currentPage,
    estado: EstadoFactura.VOIDED,
    search: debouncedSearch || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    enabled: isVoidedTab,
  });

  // Select active tab data
  const activeData = isAllTab
    ? allData
    : isActiveTab
      ? activeInvoiceData
      : isPaidTab
        ? paidInvoiceData
        : isOverdueTab
          ? overdueInvoiceData
          : voidedInvoiceData;

  const activeIsFetching = isAllTab
    ? isFetchingAll
    : isActiveTab
      ? isFetchingActiveInvoice
      : isPaidTab
        ? isFetchingPaidInvoice
        : isOverdueTab
          ? isFetchingOverdueInvoice
          : isFetchingVoidedInvoice;

  const activeError = isAllTab
    ? allError
    : isActiveTab
      ? activeInvoiceError
      : isPaidTab
        ? paidInvoiceError
        : isOverdueTab
          ? overdueInvoiceError
          : voidedInvoiceError;

  // Error handling
  if (activeError) {
    return <ErrorBoundary error={activeError} entityName="Invoices " />;
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">Invoices</h1>
            <FeatureTutorialButtons feature="invoicesAndStatements" />
          </div>
          <p className="text-sm text-muted-foreground">Manage invoices</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 mr-2">
            <Label
              htmlFor="auto-reminders-switch"
              className="text-sm cursor-pointer"
            >
              Auto reminders
            </Label>
            <Switch
              id="auto-reminders-switch"
              checked={reminderConfig?.statementRemindersEnabled ?? false}
              onCheckedChange={(checked) =>
                updateReminderConfigMutation.mutate({
                  statementRemindersEnabled: checked,
                })
              }
              disabled={
                isReminderConfigLoading ||
                updateReminderConfigMutation.isPending
              }
              aria-label="Toggle automatic statement reminders"
            />
          </div>
          <div className="flex items-center gap-2 mr-2">
            <Label
              htmlFor="client-scope-switch"
              className="text-sm cursor-pointer"
            >
              {reminderConfig?.statementClientScope === "balance"
                ? "All with balance"
                : "Overdue only"}
            </Label>
            <Switch
              id="client-scope-switch"
              className="data-[state=checked]:bg-blue-500"
              checked={
                (reminderConfig?.statementClientScope ?? "overdue") ===
                "balance"
              }
              onCheckedChange={(checked) =>
                updateReminderConfigMutation.mutate({
                  statementClientScope: checked ? "balance" : "overdue",
                })
              }
              disabled={
                isReminderConfigLoading ||
                updateReminderConfigMutation.isPending
              }
              aria-label="Toggle statement recipient scope"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => setRemindStatementOpen(true)}
          >
            Remind statement
          </Button>
          {/* TODO(test): remove Download statement (test) before shipping */}
          {/* <Button
            type="button"
            variant="outline"
            onClick={() => setDownloadStatementTestOpen(true)}
          >
            Download statement (test)
          </Button> */}
        </div>
      </div>

      {/* <DownloadStatementTestDialog
        open={downloadStatementTestOpen}
        onOpenChange={setDownloadStatementTestOpen}
      /> */}

      <RemindStatementDialog
        open={remindStatementOpen}
        onOpenChange={setRemindStatementOpen}
      />

      {/* Main Content */}
      <Card>
        <CardHeader className="p-4">
          <FacturasFilter
            searchTerm={searchTerm}
            onSearchChange={setSearch}
            dateRange={dateRange}
            onDateRangeChange={(from, to) => setDateRange(from, to)}
          />
        </CardHeader>

        <CardContent className="p-0">
          <Tabs className="w-full" value={selectedTab} onValueChange={setTab}>
            <div className="border-b px-4">
              <TabsList className="bg-transparent">
                <TabsTrigger
                  value="all"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-600 data-[state=active]:shadow-none rounded-none"
                >
                  All
                </TabsTrigger>
                <TabsTrigger
                  value="active"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-yellow-500 data-[state=active]:shadow-none rounded-none"
                >
                  Active
                </TabsTrigger>
                <TabsTrigger
                  value="paid"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none"
                >
                  Paid
                </TabsTrigger>
                <TabsTrigger
                  value="overdue"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none"
                >
                  Overdue
                </TabsTrigger>
                <TabsTrigger
                  value="voided"
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none"
                >
                  Voided
                </TabsTrigger>
              </TabsList>
            </div>

            {["all", "active", "paid", "overdue", "voided"].map((status) => (
              <TabsContent value={status} className="p-0" key={status}>
                {/* TODO(test): remove showTestInvoicePdfDownload before shipping */}
                <FacturasTable
                  facturas={activeData?.data || []}
                  isLoading={activeIsFetching}
                  onDelete={facturaModal.openDeleteModal}
                  currentPage={currentPage}
                  totalPages={activeData?.pagination.totalPages || 1}
                  totalItems={activeData?.pagination.totalItems || 0}
                  onPageChange={setPage}
                />
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Delete Confirmation Modal */}
      <EntityDeleteModal
        isOpen={facturaModal.isDeleteModalOpen}
        onClose={facturaModal.closeDeleteModal}
        onConfirm={facturaModal.handleDeleteWithConfirmation}
        entity="factura"
        entityName={`Factura #${facturaModal.facturaAEliminar?.number}`}
        isDeleting={facturaModal.isDeleting}
      />
    </div>
  );
}
