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
import { RotateCcw, Info } from "lucide-react";
import { useState } from "react";

interface InvoiceUnvoidModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (razonUnvoid?: string) => Promise<void>;
  invoiceNumber: number | null;
  isUnvoiding: boolean;
}

export function InvoiceUnvoidModal({
  isOpen,
  onClose,
  onConfirm,
  invoiceNumber,
  isUnvoiding,
}: InvoiceUnvoidModalProps) {
  const [razonUnvoid, setRazonUnvoid] = useState("");

  if (invoiceNumber === null) return null;

  const handleConfirm = async () => {
    await onConfirm(razonUnvoid.trim() || undefined);
    setRazonUnvoid("");
  };

  const handleClose = () => {
    setRazonUnvoid("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5 text-primary" />
            <span>Unvoid Invoice</span>
          </DialogTitle>
          <DialogDescription asChild>
            <div className="space-y-3 pt-2">
              <p>
                Are you sure you want to unvoid invoice{" "}
                <strong>#{invoiceNumber}</strong>?
              </p>
              <div className="flex items-start gap-2 rounded-md border border-blue-200 bg-blue-50 p-3 text-blue-800">
                <Info className="h-4 w-4 mt-0.5 shrink-0" />
                <ul className="text-sm list-disc list-inside space-y-1">
                  <li>
                    Status will be restored to Active, Overdue, or Paid based
                    on balance and due date
                  </li>
                  <li>Existing payments and notes will remain on record</li>
                  <li>Payments and notes can be registered again</li>
                  <li>The balance will not be changed</li>
                </ul>
              </div>
            </div>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="razonUnvoid" className="text-sm font-medium">
            Reason for unvoiding (optional)
          </Label>
          <Textarea
            id="razonUnvoid"
            placeholder="Enter reason for unvoiding this invoice..."
            value={razonUnvoid}
            onChange={(e) => setRazonUnvoid(e.target.value)}
            disabled={isUnvoiding}
            rows={3}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isUnvoiding}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={isUnvoiding}>
            {isUnvoiding ? "Unvoiding..." : "Unvoid Invoice"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
