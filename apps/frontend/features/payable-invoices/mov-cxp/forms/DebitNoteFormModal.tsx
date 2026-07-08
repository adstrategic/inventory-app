"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { NoteForm } from "./NoteForm";
import type { UseFormReturn } from "react-hook-form";
import type { PayableDebitNoteFormData } from "../schemas/mov-cxp-schema";

interface DebitNoteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  form: UseFormReturn<PayableDebitNoteFormData>;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  isLoading?: boolean;
  invoiceCreatedAt?: Date | null;
}

export function DebitNoteFormModal({
  isOpen,
  onClose,
  form,
  onSubmit,
  isLoading = false,
  invoiceCreatedAt,
}: DebitNoteFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className="max-w-md"
      >
        <DialogHeader>
          <DialogTitle>Register Debit Note</DialogTitle>
          <DialogDescription>
            A debit note increases the invoice balance.
          </DialogDescription>
        </DialogHeader>
        <NoteForm
          form={form}
          onSubmit={onSubmit}
          onCancel={onClose}
          isLoading={isLoading}
          invoiceCreatedAt={invoiceCreatedAt}
          submitLabel="Register Debit Note"
        />
      </DialogContent>
    </Dialog>
  );
}
