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
import { Send, AlertCircle } from "lucide-react";
import { DispatchOrder } from "../types/server-types";

interface DispatchOrderEmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  dispatchOrder: DispatchOrder | null;
  isEmitting: boolean;
}

export function DispatchOrderEmitModal({
  isOpen,
  onClose,
  onConfirm,
  dispatchOrder,
  isEmitting,
}: DispatchOrderEmitModalProps) {
  if (!dispatchOrder) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Send className="h-5 w-5 text-blue-600" />
            <span>Emit Dispatch Order</span>
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to emit dispatch order{" "}
            <strong>#{dispatchOrder.DOGNro}</strong>? This will:
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Change the status from Draft to Issued</li>
              <li>Send the document to the warehouse and the client</li>
              <li>Reserve the stock of every item</li>
              <li>Lock the header (items can still be edited and re-emitted)</li>
            </ul>
            Inventory only leaves the warehouse when the order is dispatched.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="flex space-x-2">
          <Button variant="outline" onClick={onClose} disabled={isEmitting}>
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isEmitting}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700"
          >
            <Send className="h-4 w-4" />
            {isEmitting ? "Emitting..." : "Emit Dispatch Order"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
