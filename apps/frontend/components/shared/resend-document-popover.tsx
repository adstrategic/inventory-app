"use client";

import { useState } from "react";
import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ResendDocumentPopoverProps {
  /** Pre-filled address: the document's primary email. */
  defaultEmail?: string | null;
  /** Human name used in the copy and toasts, e.g. "invoice". */
  documentLabel: string;
  onSend: (email: string) => Promise<unknown>;
  disabled?: boolean;
}

/**
 * Quick-action button that opens a popover to resend a document by email. The input starts
 * with the document's primary email and can be changed before sending.
 */
export function ResendDocumentPopover({
  defaultEmail,
  documentLabel,
  onSend,
  disabled,
}: ResendDocumentPopoverProps) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);

  const normalizedDefault =
    defaultEmail && defaultEmail !== "N/A" ? defaultEmail : "";

  const handleOpenChange = (next: boolean) => {
    if (isSending) return;
    if (next) setEmail(normalizedDefault);
    setOpen(next);
  };

  const trimmed = email.trim();
  const isValid = EMAIL_REGEX.test(trimmed);

  const handleSend = async () => {
    if (!isValid) {
      toast.error("Please enter a valid email address");
      return;
    }
    setIsSending(true);
    try {
      await onSend(trimmed);
      toast.success(`The ${documentLabel} was sent to ${trimmed}`);
      setOpen(false);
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
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="h-auto p-4 flex flex-col items-center space-y-2"
          disabled={disabled}
        >
          <Mail className="h-6 w-6" />
          <span>Resend by email</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="start">
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend();
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor="resend-document-email">
              Send {documentLabel} to
            </Label>
            <Input
              id="resend-document-email"
              type="email"
              placeholder="email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSending}
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleOpenChange(false)}
              disabled={isSending}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={!isValid || isSending}>
              {isSending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "Send"
              )}
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
