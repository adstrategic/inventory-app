"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmailRecipientsDialog } from "@/components/shared/email-recipients-dialog";

interface ResendDocumentButtonProps {
  /** Pre-filled addresses: the document's primary and secondary emails. */
  defaultEmails: Array<string | null | undefined>;
  /** Human name used in the copy and toasts, e.g. "invoice". */
  documentLabel: string;
  onSend: (emails: string[]) => Promise<unknown>;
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
        onConfirm={async (emails) => {
          await onSend(emails);
          toast.success(
            `The ${documentLabel} was sent to ${emails.join(", ")}`,
          );
        }}
      />
    </>
  );
}
