"use client";

import { Download, Mail, Plus, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProductQualityRecipient } from "../types";

interface DeliveryPanelProps {
  recipients: ProductQualityRecipient[];
  newEmail: string;
  isSending: boolean;
  isDownloading: boolean;
  onNewEmailChange: (value: string) => void;
  onAddRecipient: () => void;
  onRemoveRecipient: (id: number) => void;
  onSend: () => void;
  onDownload: () => void;
}

export function DeliveryPanel({
  recipients,
  newEmail,
  isSending,
  isDownloading,
  onNewEmailChange,
  onAddRecipient,
  onRemoveRecipient,
  onSend,
  onDownload,
}: DeliveryPanelProps) {
  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Delivery
        </p>
        <h3 className="mt-1 text-sm font-semibold">Send or download</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Add email recipients manually, then send the PDF or download it.
        </p>
      </div>

      <div className="space-y-2">
        {recipients.length === 0 ? (
          <p className="py-2 text-center text-xs text-muted-foreground">
            No recipients yet.
          </p>
        ) : (
          <div className="divide-y rounded-md border">
            {recipients.map((recipient) => (
              <div
                key={recipient.id}
                className="flex items-center gap-2 px-3 py-2"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate text-xs">
                  {recipient.email}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  onClick={() => onRemoveRecipient(recipient.id)}
                  aria-label={`Remove ${recipient.email}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <Input
            type="email"
            value={newEmail}
            onChange={(e) => onNewEmailChange(e.target.value)}
            placeholder="email@company.com"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onAddRecipient();
              }
            }}
          />
          <Button type="button" variant="outline" onClick={onAddRecipient}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          disabled={isDownloading || isSending}
          onClick={onDownload}
        >
          <Download className="mr-1.5 h-4 w-4" />
          {isDownloading ? "Generating…" : "Download PDF"}
        </Button>
        <Button
          type="button"
          disabled={isSending || isDownloading || recipients.length === 0}
          onClick={onSend}
        >
          <Send className="mr-1.5 h-4 w-4" />
          {isSending ? "Sending…" : "Send by email"}
        </Button>
      </div>
    </div>
  );
}
