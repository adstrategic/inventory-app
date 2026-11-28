"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { DispatchOrderDocumentUpload } from "./DispatchOrderDocumentUpload";
import { useDispatchOrder } from "../hooks/useDispatchOrderDocuments";
import { useToast } from "@/hooks/use-toast";
import { AlertTriangle, Loader2 } from "lucide-react";

interface DispatchOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dispatchOrderSequence: number;
  onSuccess?: () => void;
}

export function DispatchOrderDialog({
  open,
  onOpenChange,
  dispatchOrderSequence,
  onSuccess,
}: DispatchOrderDialogProps) {
  const { toast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [skipSignedDocument, setSkipSignedDocument] = useState(false);
  const dispatchMutation = useDispatchOrder();

  const handleSubmit = async () => {
    if (!skipSignedDocument && files.length === 0) {
      toast({
        variant: "destructive",
        title: "Signed document required",
        description:
          "Upload the signed document, or turn on \"Continue without uploading\" to add it later",
      });
      return;
    }

    try {
      await dispatchMutation.mutateAsync({
        sequence: dispatchOrderSequence,
        files: skipSignedDocument ? [] : files,
        skipSignedDocument,
      });

      toast({
        title: "Dispatch order dispatched successfully",
        description: skipSignedDocument
          ? "The order has been marked as dispatched. Remember to upload the signed document."
          : "The order has been marked as dispatched with the signed document",
      });

      setFiles([]);
      setSkipSignedDocument(false);
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error dispatching order",
        description: error.message || "Failed to dispatch order",
      });
    }
  };

  const handleCancel = () => {
    setFiles([]);
    setSkipSignedDocument(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Dispatch Order</DialogTitle>
          <DialogDescription>
            Dispatching takes the inventory out of the warehouse. Upload the
            signed dispatch order document. It is the proof of delivery. If you don't have it yet, you can continue without it and
            upload it later.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="flex items-center justify-between gap-4 rounded-md border p-3">
            <Label htmlFor="skip-signed-document" className="cursor-pointer">
              Continue without uploading the signed document
            </Label>
            <Switch
              id="skip-signed-document"
              checked={skipSignedDocument}
              onCheckedChange={setSkipSignedDocument}
              disabled={dispatchMutation.isPending}
            />
          </div>

          {skipSignedDocument ? (
            <div className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                The signed document is still pending. You can upload it later
                from the dispatch orders list or the order details.
              </p>
            </div>
          ) : (
            <DispatchOrderDocumentUpload
              files={files}
              onFilesChange={setFiles}
              disabled={dispatchMutation.isPending}
            />
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={dispatchMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={
              dispatchMutation.isPending ||
              (!skipSignedDocument && files.length === 0)
            }
          >
            {dispatchMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Dispatching...
              </>
            ) : (
              "Dispatch Order"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}



