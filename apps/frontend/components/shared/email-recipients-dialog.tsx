"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_RECIPIENTS = 10;

/** Drops empty / "N/A" entries and case-insensitive duplicates. */
export function normalizeRecipients(
  emails: Array<string | null | undefined>,
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of emails) {
    const email = raw?.trim();
    if (!email || email === "N/A") continue;
    const key = email.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(email);
  }
  return result;
}

interface EmailRecipientsFieldsProps {
  emails: string[];
  onChange: (emails: string[]) => void;
  disabled?: boolean;
}

/**
 * Editable list of recipient emails with an "add recipient" button. Reusable inside other
 * dialogs (e.g. the invoice creation modal) as well as in {@link EmailRecipientsDialog}.
 */
export function EmailRecipientsFields({
  emails,
  onChange,
  disabled,
}: EmailRecipientsFieldsProps) {
  const update = (index: number, value: string) =>
    onChange(emails.map((email, i) => (i === index ? value : email)));

  return (
    <div className="grid gap-2">
      <Label>Recipients</Label>
      {emails.map((email, index) => {
        const invalid = email.trim() !== "" && !EMAIL_REGEX.test(email.trim());
        return (
          <div key={index} className="flex items-center gap-2">
            <Input
              type="email"
              placeholder="email@example.com"
              value={email}
              onChange={(e) => update(index, e.target.value)}
              disabled={disabled}
              aria-invalid={invalid}
              aria-label={`Recipient ${index + 1}`}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={() => onChange(emails.filter((_, i) => i !== index))}
              disabled={disabled || emails.length === 1}
              aria-label={`Remove recipient ${index + 1}`}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        );
      })}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit"
        onClick={() => onChange([...emails, ""])}
        disabled={disabled || emails.length >= MAX_RECIPIENTS}
      >
        <Plus className="mr-1 h-4 w-4" />
        Add recipient
      </Button>
      <p className="text-xs text-muted-foreground">
        Each recipient gets their own copy; they won&apos;t see who else
        received it.
      </p>
    </div>
  );
}

/** Returns the valid, de-duplicated recipients, or null when any filled entry is invalid / none given. */
export function validateRecipients(emails: string[]): string[] | null {
  const filled = emails.map((e) => e.trim()).filter(Boolean);
  if (filled.length === 0 || filled.some((e) => !EMAIL_REGEX.test(e))) {
    return null;
  }
  return normalizeRecipients(filled);
}

/** Initial list for the fields: at least one (possibly empty) row. */
export function initialRecipients(
  defaults: Array<string | null | undefined>,
): string[] {
  const normalized = normalizeRecipients(defaults);
  return normalized.length > 0 ? normalized : [""];
}

interface EmailRecipientsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Pre-filled addresses: the document's primary and secondary emails. */
  defaultEmails: Array<string | null | undefined>;
  confirmLabel: string;
  /** Human name used in toasts, e.g. "invoice". */
  documentLabel: string;
  onConfirm: (emails: string[]) => Promise<unknown>;
}

/** Centered modal to choose who receives a document by email before sending/emitting it. */
export function EmailRecipientsDialog({
  open,
  onOpenChange,
  title,
  description,
  defaultEmails,
  confirmLabel,
  documentLabel,
  onConfirm,
}: EmailRecipientsDialogProps) {
  const [emails, setEmails] = useState<string[]>([""]);
  const [isSending, setIsSending] = useState(false);

  // Reset to the document's emails every time the dialog opens.
  useEffect(() => {
    if (open) setEmails(initialRecipients(defaultEmails));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const valid = validateRecipients(emails);

  const handleOpenChange = (next: boolean) => {
    if (isSending) return;
    onOpenChange(next);
  };

  const handleConfirm = async () => {
    if (!valid) {
      toast.error("Please enter valid email addresses");
      return;
    }
    setIsSending(true);
    try {
      await onConfirm(valid);
      onOpenChange(false);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : `Could not send the ${documentLabel}`,
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void handleConfirm();
          }}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              {description ?? `Choose who will receive the ${documentLabel}.`}
            </DialogDescription>
          </DialogHeader>
          <EmailRecipientsFields
            emails={emails}
            onChange={setEmails}
            disabled={isSending}
          />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isSending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!valid || isSending}>
              {isSending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                confirmLabel
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
