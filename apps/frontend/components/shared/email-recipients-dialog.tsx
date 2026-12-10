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
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { InternalCopy } from "@/lib/email-payload";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_RECIPIENTS = 10;

export type { InternalCopy };

export const INTERNAL_COPY_OPTIONS: ReadonlyArray<{
  value: InternalCopy;
  email: string;
}> = [
  { value: "sales", email: "sales@cimaproduceinc.com" },
  { value: "admin", email: "admin@cimaproduceinc.com" },
];

/** What the user chose in {@link EmailRecipientsDialog} besides the recipients. */
export interface EmailDialogOptions {
  /** False when the document is issued without emailing it (recipients are then empty). */
  sendEmail: boolean;
  internalCopies: InternalCopy[];
}

interface SendEmailSwitchProps {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  /** Shown under the switch when it is off. */
  offHint?: string;
}

/** "Send email" switch for issuing a document with or without emailing it. */
export function SendEmailSwitch({
  id,
  checked,
  onCheckedChange,
  disabled,
  offHint,
}: SendEmailSwitchProps) {
  return (
    <div className="grid gap-1">
      <div className="flex items-center gap-2">
        <Switch
          id={id}
          checked={checked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
        />
        <Label htmlFor={id}>Send email</Label>
      </div>
      {!checked && (
        <p className="text-xs text-muted-foreground">
          {offHint ??
            "No email will be sent. You can send it later with “Resend by email”."}
        </p>
      )}
    </div>
  );
}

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
  /** `emails` is empty when the user turned "Send email" off. */
  onConfirm: (emails: string[], options: EmailDialogOptions) => Promise<unknown>;
  /** Shows a "Send email" switch so the document can be issued without emailing it. */
  allowSkipEmail?: boolean;
  /** Button label when "Send email" is off, e.g. "Issue without email". */
  skipEmailConfirmLabel?: string;
  /** Hint under the switch when "Send email" is off. */
  skipEmailHint?: string;
  /** Shows checkboxes to BCC sales@ / admin@ (unchecked by default). */
  showInternalCopies?: boolean;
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
  allowSkipEmail = false,
  skipEmailConfirmLabel,
  skipEmailHint,
  showInternalCopies = false,
}: EmailRecipientsDialogProps) {
  const [emails, setEmails] = useState<string[]>([""]);
  const [sendEmail, setSendEmail] = useState(true);
  const [internalCopies, setInternalCopies] = useState<InternalCopy[]>([]);
  const [isSending, setIsSending] = useState(false);

  // Reset to the document's emails (and the default options) every time the dialog opens.
  useEffect(() => {
    if (open) {
      setEmails(initialRecipients(defaultEmails));
      setSendEmail(true);
      setInternalCopies([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const valid = validateRecipients(emails);
  const skipping = allowSkipEmail && !sendEmail;

  const toggleCopy = (copy: InternalCopy, checked: boolean) =>
    setInternalCopies((current) =>
      checked
        ? [...current.filter((c) => c !== copy), copy]
        : current.filter((c) => c !== copy),
    );

  const handleOpenChange = (next: boolean) => {
    if (isSending) return;
    onOpenChange(next);
  };

  const handleConfirm = async () => {
    if (!skipping && !valid) {
      toast.error("Please enter valid email addresses");
      return;
    }
    setIsSending(true);
    try {
      await onConfirm(skipping ? [] : (valid ?? []), {
        sendEmail: !skipping,
        internalCopies: skipping ? [] : internalCopies,
      });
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
          {allowSkipEmail && (
            <SendEmailSwitch
              id="email-dialog-send-email"
              checked={sendEmail}
              onCheckedChange={setSendEmail}
              disabled={isSending}
              offHint={skipEmailHint}
            />
          )}
          {!skipping && (
            <EmailRecipientsFields
              emails={emails}
              onChange={setEmails}
              disabled={isSending}
            />
          )}
          {!skipping && showInternalCopies && (
            <div className="grid gap-2">
              <Label>Internal copies</Label>
              {INTERNAL_COPY_OPTIONS.map(({ value, email }) => (
                <div key={value} className="flex items-center gap-2">
                  <Checkbox
                    id={`email-dialog-copy-${value}`}
                    checked={internalCopies.includes(value)}
                    onCheckedChange={(checked) =>
                      toggleCopy(value, checked === true)
                    }
                    disabled={isSending}
                  />
                  <Label
                    htmlFor={`email-dialog-copy-${value}`}
                    className="font-normal"
                  >
                    Copy to {email}
                  </Label>
                </div>
              ))}
              <p className="text-xs text-muted-foreground">
                Copies are hidden (BCC): recipients won&apos;t see them.
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isSending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={(!skipping && !valid) || isSending}>
              {isSending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {skipping ? "Saving..." : "Sending..."}
                </>
              ) : skipping ? (
                (skipEmailConfirmLabel ?? confirmLabel)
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
