"use client";

import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { useProductQuality } from "../hooks/useProductQuality";
import {
  useDownloadProductQuality,
  useSendProductQuality,
} from "../hooks/useProductQualitySend";
import {
  buildReportPayload,
  buildSendPayload,
  formatDisplayDate,
} from "../types";
import { DeliveryPanel } from "./DeliveryPanel";
import { QualityEditor } from "./QualityEditor";
import { QualityPreview } from "./QualityPreview";

export function ProductQualityContent() {
  const {
    form,
    photos,
    recipients,
    newEmail,
    isAddingPhotos,
    updateField,
    setYesNo,
    addPhotos,
    removePhoto,
    setNewEmail,
    addRecipient,
    removeRecipient,
  } = useProductQuality();

  const sendMutation = useSendProductQuality();
  const downloadMutation = useDownloadProductQuality();

  const validateRequired = (): boolean => {
    if (!form.product.trim()) {
      toast.error("Product is required");
      return false;
    }
    if (!form.lot.trim()) {
      toast.error("LOT / PO is required");
      return false;
    }
    if (!form.responsable.trim()) {
      toast.error("Responsible person is required");
      return false;
    }
    if (!form.date) {
      toast.error("Date is required");
      return false;
    }
    return true;
  };

  const handleAddRecipient = () => {
    const ok = addRecipient();
    if (!ok && newEmail.trim()) {
      toast.error("Enter a valid email that is not already added");
    }
  };

  const handleDownload = async () => {
    if (!validateRequired()) return;
    const toastId = toast.loading("Generating PDF…");
    try {
      await downloadMutation.mutateAsync(buildReportPayload(form, photos));
      toast.success("PDF downloaded", { id: toastId });
    } catch (err: any) {
      toast.error(err?.message || "Failed to download PDF", { id: toastId });
    }
  };

  const handleSend = async () => {
    if (!validateRequired()) return;
    if (recipients.length === 0) {
      toast.error("Add at least one email recipient");
      return;
    }
    const toastId = toast.loading("Sending product quality report…");
    try {
      const result = await sendMutation.mutateAsync(
        buildSendPayload(form, photos, recipients),
      );
      toast.success("Report sent", {
        id: toastId,
        description: `Delivered to ${result.to.join(", ")}.`,
      });
    } catch (err: any) {
      toast.error(err?.message || "Failed to send report", { id: toastId });
    }
  };

  const handleAddPhotos = async (files: FileList) => {
    try {
      await addPhotos(files);
    } catch (err: any) {
      toast.error(err?.message || "Failed to process photos");
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 md:p-8">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Product quality{" "}
          <span className="mx-1.5 text-muted-foreground/50">/</span> New report
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          Product Quality generator
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Edit the template, add photos, then download or email the report.{" "}
          {form.date ? `Date: ${formatDisplayDate(form.date)}.` : null}
        </p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.85fr)]">
        <Card>
          <CardHeader className="border-b pb-4">
            <p className="text-sm text-muted-foreground">
              Fill in inspection details. Changes update the live preview.
            </p>
          </CardHeader>
          <CardContent className="pt-6">
            <QualityEditor
              form={form}
              photos={photos}
              isAddingPhotos={isAddingPhotos}
              onUpdateField={updateField}
              onSetYesNo={setYesNo}
              onAddPhotos={handleAddPhotos}
              onRemovePhoto={removePhoto}
            />
          </CardContent>
        </Card>

        <aside className="grid gap-4">
          <Card>
            <CardContent className="pt-6">
              <QualityPreview form={form} photos={photos} />
            </CardContent>
          </Card>

          <DeliveryPanel
            recipients={recipients}
            newEmail={newEmail}
            isSending={sendMutation.isPending}
            isDownloading={downloadMutation.isPending}
            onNewEmailChange={setNewEmail}
            onAddRecipient={handleAddRecipient}
            onRemoveRecipient={removeRecipient}
            onSend={handleSend}
            onDownload={handleDownload}
          />
        </aside>
      </div>
    </div>
  );
}
