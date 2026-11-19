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
import { DispatchOrderDocumentUpload } from "./DispatchOrderDocumentUpload";
import { useUploadSignedDocument } from "../hooks/useDispatchOrderDocuments";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface DispatchOrderSignedDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dispatchOrderSequence: number;
}

/**
 * Uploads the signed document of an order that was already dispatched without it.
 * Used from both the list and the details page.
 */
export function DispatchOrderSignedDocumentDialog({
  open,
  onOpenChange,
  dispatchOrderSequence,
}: DispatchOrderSignedDocumentDialogProps) {
  const { toast } = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const uploadMutation = useUploadSignedDocument();

  const close = (nextOpen: boolean) => {
    if (!nextOpen) setFiles([]);
    onOpenChange(nextOpen);
  };

  const handleSubmit = async () => {
    if (files.length === 0) return;

    try {
      await uploadMutation.mutateAsync({
        sequence: dispatchOrderSequence,
        files,
      });
      toast({
        title: "Signed document uploaded",
        description: "The signed document was added to this dispatch order.",
      });
      close(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error uploading document",
        description: error.message || "Failed to upload the signed document",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Upload signed document</DialogTitle>
          <DialogDescription>
            Upload the signed dispatch order document. It is the proof of
            delivery for this order.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <DispatchOrderDocumentUpload
            files={files}
            onFilesChange={setFiles}
            disabled={uploadMutation.isPending}
          />
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => close(false)}
            disabled={uploadMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={uploadMutation.isPending || files.length === 0}
          >
            {uploadMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              "Upload document"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
