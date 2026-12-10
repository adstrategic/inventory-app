"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  EmailRecipientsDialog,
  INTERNAL_COPY_OPTIONS,
  type InternalCopy,
} from "@/components/shared/email-recipients-dialog";

interface ResendDocumentButtonProps {
  /** Pre-filled addresses: the document's primary and secondary emails. */
  defaultEmails: Array<string | null | undefined>;
  /** Human name used in the copy and toasts, e.g. "invoice". */
  documentLabel: string;
  /** `internalCopies`: internal mailboxes picked to get a hidden (BCC) copy. */
  onSend: (emails: string[], internalCopies: InternalCopy[]) => Promise<unknown>;
  disabled?: boolean;
}

/** Quick-action button that opens a centered dialog to resend a document to chosen recipients. */
export function ResendDocumentButton({
  defaultEmails,
  documentLabel,
  onSend,
  disabled,
}: ResendDocumentButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="h-auto p-4 flex flex-col items-center space-y-2"
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        <Mail className="h-6 w-6" />
        <span>Resend by email</span>
      </Button>
      <EmailRecipientsDialog
        open={open}
        onOpenChange={setOpen}
        title={`Resend ${documentLabel}`}
        defaultEmails={defaultEmails}
        documentLabel={documentLabel}
        confirmLabel="Send"
        showInternalCopies
        onConfirm={async (emails, { internalCopies }) => {
          await onSend(emails, internalCopies);
          const copies = INTERNAL_COPY_OPTIONS.filter((option) =>
            internalCopies.includes(option.value),
          ).map((option) => option.email);
          toast.success(
            `The ${documentLabel} was sent to ${emails.join(", ")}` +
              (copies.length > 0 ? ` (copy to ${copies.join(", ")})` : ""),
          );
        }}
      />
    </>
  );
}
