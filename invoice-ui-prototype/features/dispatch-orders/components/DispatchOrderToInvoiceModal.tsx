"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileText, Loader2 } from "lucide-react";
import { DispatchOrder } from "../types/server-types";

interface DispatchOrderToInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  dispatchOrder: DispatchOrder | null;
  isCreating: boolean;
}

export function DispatchOrderToInvoiceModal({
  isOpen,
  onClose,
  onConfirm,
  dispatchOrder,
  isCreating,
}: DispatchOrderToInvoiceModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5 text-blue-600" />
            <span>Convert to Invoice</span>
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to convert Dispatch Order{" "}
            <strong>#{dispatchOrder?.DOGNro}</strong> to an invoice? This action
            will create a new invoice based on the dispatch order details.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="flex space-x-2">
          <Button variant="outline" onClick={onClose} disabled={isCreating}>
            Cancel
          </Button>
          <Button
            variant="default"
            onClick={onConfirm}
            disabled={isCreating}
            className="flex items-center space-x-2"
          >
            {isCreating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Creating...</span>
              </>
            ) : (
              <>
                <FileText className="h-4 w-4" />
                <span>Confirm</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
