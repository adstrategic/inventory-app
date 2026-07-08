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
import type { PayableCreditNoteFormData } from "../schemas/mov-cxp-schema";

interface CreditNoteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  form: UseFormReturn<PayableCreditNoteFormData>;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  isLoading?: boolean;
  invoiceCreatedAt?: Date | null;
}

export function CreditNoteFormModal({
  isOpen,
  onClose,
  form,
  onSubmit,
  isLoading = false,
  invoiceCreatedAt,
}: CreditNoteFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className="max-w-md"
      >
        <DialogHeader>
          <DialogTitle>Register Credit Note</DialogTitle>
          <DialogDescription>
            A credit note reduces the invoice balance (no inventory return).
          </DialogDescription>
        </DialogHeader>
        <NoteForm
          form={form}
          onSubmit={onSubmit}
          onCancel={onClose}
          isLoading={isLoading}
          invoiceCreatedAt={invoiceCreatedAt}
          submitLabel="Register Credit Note"
        />
      </DialogContent>
    </Dialog>
  );
}
