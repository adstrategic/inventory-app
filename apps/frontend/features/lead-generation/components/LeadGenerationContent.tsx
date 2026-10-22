"use client";

import { useMemo } from "react";
import { toast } from "sonner";
import { SuspenseFallback } from "@/components/loading-component";
import { ErrorBoundary } from "@/components/error-boundary";
import { useLeadGeneration } from "../hooks/useLeadGeneration";
import {
  useDownloadPriceList,
  useLeadGenerationCatalog,
  useSaveLeadGenerationCatalog,
  useSendPriceList,
} from "../hooks/useLeadGenerationCatalog";
import {
  useCreateLead,
  useDeleteLead,
  useLeads,
  useUpdateLead,
} from "../hooks/useLeads";
import {
  buildSavePayload,
  hydrateCatalogFromServer,
  mapLeadToRecipient,
  parseQuantity,
  priceLabel,
} from "../types";
import { EmailPreviewDialog } from "./EmailPreviewDialog";
import { PreviewPanel } from "./PreviewPanel";
import { ProductComposer } from "./ProductComposer";
import { RecipientsPanel } from "./RecipientsPanel";

export function LeadGenerationContent() {
  const {
    data: catalogData,
    isLoading: catalogLoading,
    error: catalogError,
  } = useLeadGenerationCatalog();
  const {
    data: leadsData,
    isLoading: leadsLoading,
    error: leadsError,
  } = useLeads();
  const saveMutation = useSaveLeadGenerationCatalog();
  const sendMutation = useSendPriceList();
  const downloadMutation = useDownloadPriceList();
  const createLeadMutation = useCreateLead();
  const updateLeadMutation = useUpdateLead();
  const deleteLeadMutation = useDeleteLead();

  const hydrated = useMemo(() => {
    if (!catalogData) {
      return { selected: [], prices: {}, ready: false };
    }
    const mapped = hydrateCatalogFromServer(catalogData.data);
    return {
      selected: mapped.selected,
      prices: mapped.prices,
      ready: true,
    };
  }, [catalogData]);

  const recipients = useMemo(
    () => (leadsData?.data ?? []).map(mapLeadToRecipient),
    [leadsData],
  );

  const {
    items,
    productPrices,
    recipientsOpen,
    setRecipientsOpen,
    fullRecipients,
    setFullRecipients,
    preview,
    setPreview,
    draggedId,
    setDraggedId,
    newEmail,
    setNewEmail,
    newLabel,
    setNewLabel,
    addItem,
    updateItemName,
    updateItemQuantity,
    removeProduct,
    moveItem,
    dropItem,
    updateProductPrice,
  } = useLeadGeneration({
    initialItems: hydrated.selected,
    initialPrices: hydrated.prices,
    hydrated: hydrated.ready,
  });

  const handleSave = async () => {
    if (items.some((item) => !item.name.trim())) {
      toast.error("Every product needs a name");
      return;
    }
    try {
      await saveMutation.mutateAsync(
        buildSavePayload(items, productPrices),
      );
      toast.success("Catalog saved");
    } catch (err: any) {
      toast.error(err?.message || "Failed to save catalog");
    }
  };

  const buildPriceListPayload = (): {
    items: { name: string; price: string; quantity: number | null }[];
  } => ({
    items: items.map((item) => ({
      name: item.name.trim(),
      price: priceLabel(productPrices[item.id]),
      quantity: parseQuantity(item.quantity),
    })),
  });

  const validatePriceListItems = (action: "sending" | "downloading") => {
    if (items.length === 0) {
      toast.error(
        action === "sending"
          ? "Add at least one product before sending"
          : "Add at least one product before downloading",
      );
      return false;
    }
    if (items.some((item) => !item.name.trim())) {
      toast.error("Every product needs a name");
      return false;
    }
    return true;
  };

  const handleDownloadPriceList = async () => {
    if (!validatePriceListItems("downloading")) return;
    const toastId = toast.loading("Generating price list PDF…");
    try {
      await downloadMutation.mutateAsync(buildPriceListPayload());
      toast.success("Price list PDF downloaded", { id: toastId });
    } catch (err: any) {
      toast.error(err?.message || "Failed to generate price list PDF", {
        id: toastId,
      });
    }
  };

  const handleSendPriceList = async () => {
    if (!validatePriceListItems("sending")) return;
    const toastId = toast.loading("Sending price list…");
    try {
      const result = await sendMutation.mutateAsync(buildPriceListPayload());
      toast.success("Price list is being processed", {
        id: toastId,
        description:
          result.mode === "test"
            ? `Delivery in progress to ${result.to} (test mode).`
            : `Delivery in progress to ${result.to}.`,
      });
    } catch (err: any) {
      toast.error(err?.message || "Failed to send price list", {
        id: toastId,
      });
    }
  };

  const handleAddLead = async () => {
    const email = newEmail.trim();
    const companyName = newLabel.trim();
    if (!email || !companyName) {
      toast.error("Company name and email are required");
      return;
    }
    try {
      await createLeadMutation.mutateAsync({
        companyName,
        email,
        active: true,
      });
      setNewEmail("");
      setNewLabel("");
      toast.success("Lead added");
    } catch (err: any) {
      toast.error(err?.message || "Failed to add lead");
    }
  };

  const handleToggleActive = async (id: number, active: boolean) => {
    try {
      await updateLeadMutation.mutateAsync({
        id,
        payload: { active },
      });
    } catch (err: any) {
      toast.error(err?.message || "Failed to update lead");
    }
  };

  const handleRemoveLead = async (id: number) => {
    try {
      await deleteLeadMutation.mutateAsync(id);
      toast.success("Lead removed");
    } catch (err: any) {
      toast.error(err?.message || "Failed to remove lead");
    }
  };

  if (catalogLoading) {
    return <SuspenseFallback />;
  }

  const error = catalogError || leadsError;
  if (error) {
    return (
      <ErrorBoundary
        error={error instanceof Error ? error : new Error(String(error))}
        entityName="Lead Generation"
      />
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4 overflow-x-hidden p-4 md:p-8">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Communications{" "}
          <span className="mx-1.5 text-muted-foreground/50">/</span> New send
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          Catalog update
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Prepare the products and prices you want to share with your customers.
        </p>
      </div>

      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)]">
        <div className="min-w-0">
          <ProductComposer
            items={items}
            productPrices={productPrices}
            draggedId={draggedId}
            isSaving={saveMutation.isPending}
            isSending={sendMutation.isPending}
            isDownloading={downloadMutation.isPending}
            onAdd={addItem}
            onRemove={removeProduct}
            onMove={moveItem}
            onDrop={dropItem}
            onDragStart={setDraggedId}
          onUpdateName={updateItemName}
          onUpdateQuantity={updateItemQuantity}
          onUpdatePrice={updateProductPrice}
            onSave={handleSave}
            onSendPriceList={handleSendPriceList}
            onDownloadPriceList={handleDownloadPriceList}
          />
        </div>

        <aside className="grid min-w-0 gap-4">
          <PreviewPanel onOpenPreview={setPreview} />
          <RecipientsPanel
            recipients={recipients}
            recipientsOpen={recipientsOpen}
            fullRecipients={fullRecipients}
            newEmail={newEmail}
            newLabel={newLabel}
            isLoading={leadsLoading}
            isAdding={createLeadMutation.isPending}
            togglingId={
              updateLeadMutation.isPending
                ? updateLeadMutation.variables?.id ?? null
                : null
            }
            deletingId={
              deleteLeadMutation.isPending
                ? deleteLeadMutation.variables ?? null
                : null
            }
            onToggleOpen={() => setRecipientsOpen(!recipientsOpen)}
            onToggleFull={setFullRecipients}
            onNewEmailChange={setNewEmail}
            onNewLabelChange={setNewLabel}
            onAdd={handleAddLead}
            onRemove={handleRemoveLead}
            onToggleActive={handleToggleActive}
          />
        </aside>
      </div>

      <EmailPreviewDialog
        open={preview !== null}
        preview={preview}
        items={items}
        productPrices={productPrices}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
        onTabChange={setPreview}
      />
    </div>
  );
}
