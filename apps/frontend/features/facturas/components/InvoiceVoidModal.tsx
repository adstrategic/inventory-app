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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { XCircle, AlertTriangle } from "lucide-react";
import { useState } from "react";

interface InvoiceVoidModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (razonVoid?: string) => Promise<void>;
  invoiceNumber: number | null;
  isVoiding: boolean;
  /** The invoice was billed from a dispatch order: voiding returns its inventory. */
  returnsInventory?: boolean;
}

export function InvoiceVoidModal({
  isOpen,
  onClose,
  onConfirm,
  invoiceNumber,
  isVoiding,
  returnsInventory = false,
}: InvoiceVoidModalProps) {
  const [razonVoid, setRazonVoid] = useState("");

  if (invoiceNumber === null) return null;

  const handleConfirm = async () => {
    await onConfirm(razonVoid.trim() || undefined);
    setRazonVoid("");
  };

  const handleClose = () => {
    setRazonVoid("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <XCircle className="h-5 w-5 text-destructive" />
            <span>Void Invoice</span>
          </DialogTitle>
          <DialogDescription asChild>
            <div className="space-y-3 pt-2">
              <p>
                Are you sure you want to void invoice{" "}
                <strong>#{invoiceNumber}</strong>?
              </p>
              <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-800">
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                <ul className="text-sm list-disc list-inside space-y-1">
                  <li>The status will change to Voided</li>
                  <li>Existing payments and notes will remain on record</li>
                  <li>No further payments or notes can be registered</li>
                  <li>The balance will not be changed</li>
                  {returnsInventory && (
                    <>
                      <li>
                        Inventory that left with the dispatch order goes back
                        to its lots
                      </li>
                      <li>The invoice cannot be unvoided afterwards</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="razonVoid" className="text-sm font-medium">
            Reason for voiding (optional)
          </Label>
          <Textarea
            id="razonVoid"
            placeholder="Enter reason for voiding this invoice..."
            value={razonVoid}
            onChange={(e) => setRazonVoid(e.target.value)}
            disabled={isVoiding}
            rows={3}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isVoiding}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={isVoiding}
          >
            {isVoiding ? "Voiding..." : "Void Invoice"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
