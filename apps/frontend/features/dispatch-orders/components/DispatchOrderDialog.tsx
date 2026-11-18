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
import { useDispatchOrder } from "../hooks/useDispatchOrderDocuments";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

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
  const dispatchMutation = useDispatchOrder();

  const handleSubmit = async () => {
    if (files.length === 0) {
      toast({
        variant: "destructive",
        title: "Signed document required",
        description: "Please upload the signed document to dispatch the order",
      });
      return;
    }

    try {
      await dispatchMutation.mutateAsync({
        sequence: dispatchOrderSequence,
        files,
      });

      toast({
        title: "Dispatch order dispatched successfully",
        description: "The order has been marked as dispatched with the signed document",
      });

      setFiles([]);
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
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Dispatch Order</DialogTitle>
          <DialogDescription>
            Upload the signed dispatch order document. It is the proof of
            delivery and is required to mark this order as dispatched.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <DispatchOrderDocumentUpload
            files={files}
            onFilesChange={setFiles}
            disabled={dispatchMutation.isPending}
          />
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
            disabled={dispatchMutation.isPending || files.length === 0}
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



