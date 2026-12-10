"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  EmailRecipientsFields,
  initialRecipients,
  validateRecipients,
} from "@/components/shared/email-recipients-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Textarea } from "@/components/ui/textarea";
import { useVoidPurchaseOrder } from "../hooks/usePurchaseOrders";

// Mirrors the backend limit (MAX_VOID_MESSAGE_LENGTH).
const MAX_MESSAGE_LENGTH = 5000;

// Mirrors purchaseOrderVoidedSubject in the backend; shown, never editable.
const voidSubject = (number: number) =>
  `CIMA Purchase Order Voided - #${number}`;

const defaultMessage = (number: number) =>
  `Hello,

Purchase order #${number} has been voided. Please disregard it and do not ship against it. A copy marked VOIDED is attached.

Thank you.`;

export interface VoidPurchaseOrderTarget {
  secuencia: number;
  number: number;
  emails: Array<string | null | undefined>;
}

interface Props {
  /** The order being voided; null keeps the dialog closed. */
  target: VoidPurchaseOrderTarget | null;
  onClose: () => void;
}

/** Confirms voiding an issued order, optionally emailing the supplier. */
export function VoidPurchaseOrderDialog({ target, onClose }: Props) {
  const voidOrder = useVoidPurchaseOrder();
  const [sendEmail, setSendEmail] = useState(true);
  const [emails, setEmails] = useState<string[]>([""]);
  const [message, setMessage] = useState("");

  // Start from the defaults every time the dialog opens for an order.
  useEffect(() => {
    if (!target) return;
    setSendEmail(true);
    setEmails(initialRecipients(target.emails));
    setMessage(defaultMessage(target.number));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target?.secuencia]);

  const recipients = validateRecipients(emails);
  const isPending = voidOrder.isPending;
  const canConfirm =
    !isPending &&
    (!sendEmail || (recipients !== null && message.trim() !== ""));

  const close = () => {
    if (!isPending) onClose();
  };

  const handleConfirm = async () => {
    if (!target || !canConfirm) return;
    try {
      await voidOrder.mutateAsync({
        secuencia: target.secuencia,
        data:
          sendEmail && recipients
            ? { sendEmail: true, emails: recipients, message: message.trim() }
            : { sendEmail: false },
      });
      toast.success(
        sendEmail
          ? `Purchase order voided. Emailing ${recipients?.join(", ")}`
          : "Purchase order voided without emailing the supplier",
      );
      onClose();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not void the purchase order",
      );
    }
  };

  return (
    <Dialog open={target !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void handleConfirm();
          }}
        >
          <DialogHeader>
            <DialogTitle>Void purchase order #{target?.number}</DialogTitle>
            <DialogDescription>
              A voided purchase order cannot be restored.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-2">
            <Checkbox
              id="void-send-email"
              checked={sendEmail}
              onCheckedChange={(checked) => setSendEmail(checked === true)}
              disabled={isPending}
            />
            <Label htmlFor="void-send-email">Send email to supplier</Label>
          </div>

          {sendEmail && (
            <>
              <EmailRecipientsFields
                emails={emails}
                onChange={setEmails}
                disabled={isPending}
              />
              <div className="grid gap-2">
                <Label htmlFor="void-subject">Subject</Label>
                <Input
                  id="void-subject"
                  value={target ? voidSubject(target.number) : ""}
                  readOnly
                  tabIndex={-1}
                  className="bg-muted text-muted-foreground"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="void-message">Message</Label>
                <Textarea
                  id="void-message"
                  rows={7}
                  maxLength={MAX_MESSAGE_LENGTH}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={isPending}
                />
                <p className="text-xs text-muted-foreground">
                  The purchase order PDF, marked VOIDED, is attached.
                </p>
              </div>
            </>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={close}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={!canConfirm}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Voiding...
                </>
              ) : sendEmail ? (
                "Void and send email"
              ) : (
                "Void without email"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
