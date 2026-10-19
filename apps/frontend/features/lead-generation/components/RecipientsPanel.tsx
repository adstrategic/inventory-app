"use client";

import {
  ChevronDown,
  Mail,
  Maximize2,
  Plus,
  Trash2,
  UserRoundPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type { Recipient } from "../types";

interface RecipientsPanelProps {
  recipients: Recipient[];
  recipientsOpen: boolean;
  fullRecipients: boolean;
  newEmail: string;
  newLabel: string;
  isLoading?: boolean;
  isAdding?: boolean;
  togglingId?: number | null;
  deletingId?: number | null;
  onToggleOpen: () => void;
  onToggleFull: (open: boolean) => void;
  onNewEmailChange: (value: string) => void;
  onNewLabelChange: (value: string) => void;
  onAdd: () => void;
  onRemove: (id: number) => void;
  onToggleActive: (id: number, active: boolean) => void;
}

function RecipientList({
  recipients,
  togglingId,
  deletingId,
  onRemove,
  onToggleActive,
}: {
  recipients: Recipient[];
  togglingId?: number | null;
  deletingId?: number | null;
  onRemove: (id: number) => void;
  onToggleActive: (id: number, active: boolean) => void;
}) {
  if (recipients.length === 0) {
    return (
      <p className="py-4 text-center text-xs text-muted-foreground">
        No leads yet. Add a company email below or import from Blue Book.
      </p>
    );
  }

  return (
    <div className="divide-y">
      {recipients.map((recipient) => (
        <div
          key={recipient.id}
          className={cn(
            "flex min-w-0 items-center gap-2 py-3 first:pt-0 last:pb-0 sm:gap-3",
            !recipient.active && "opacity-60",
          )}
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-bold text-muted-foreground">
            {recipient.label.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1 overflow-hidden">
            <p className="truncate text-xs font-medium">{recipient.email}</p>
            <p className="truncate text-[10px] text-muted-foreground">
              {recipient.label}
            </p>
          </div>
          <Switch
            className="shrink-0"
            checked={recipient.active}
            disabled={togglingId === recipient.id}
            onCheckedChange={(checked) =>
              onToggleActive(recipient.id, checked)
            }
            aria-label={`${recipient.active ? "Deactivate" : "Activate"} ${recipient.email}`}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
            disabled={deletingId === recipient.id}
            onClick={() => onRemove(recipient.id)}
            aria-label={`Remove ${recipient.email}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ))}
    </div>
  );
}

function AddRecipientForm({
  newEmail,
  newLabel,
  isAdding,
  onNewEmailChange,
  onNewLabelChange,
  onAdd,
}: {
  newEmail: string;
  newLabel: string;
  isAdding?: boolean;
  onNewEmailChange: (value: string) => void;
  onNewLabelChange: (value: string) => void;
  onAdd: () => void;
}) {
  return (
    <div className="space-y-2 border-t pt-3">
      <div className="relative">
        <Mail className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="h-9 pl-9 text-sm"
          value={newEmail}
          onChange={(event) => onNewEmailChange(event.target.value)}
          placeholder="email@company.com"
          aria-label="New email"
          disabled={isAdding}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onAdd();
            }
          }}
        />
      </div>
      <div className="relative">
        <UserRoundPlus className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="h-9 pl-9 text-sm"
          value={newLabel}
          onChange={(event) => onNewLabelChange(event.target.value)}
          placeholder="Company name"
          aria-label="Company name"
          disabled={isAdding}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onAdd();
            }
          }}
        />
      </div>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="w-full"
        disabled={isAdding || !newEmail.trim() || !newLabel.trim()}
        onClick={onAdd}
      >
        <Plus className="mr-1.5 h-4 w-4" />
        {isAdding ? "Adding…" : "Add"}
      </Button>
    </div>
  );
}

function RecipientsBody({
  recipients,
  newEmail,
  newLabel,
  isLoading,
  isAdding,
  togglingId,
  deletingId,
  onNewEmailChange,
  onNewLabelChange,
  onAdd,
  onRemove,
  onToggleActive,
}: {
  recipients: Recipient[];
  newEmail: string;
  newLabel: string;
  isLoading?: boolean;
  isAdding?: boolean;
  togglingId?: number | null;
  deletingId?: number | null;
  onNewEmailChange: (value: string) => void;
  onNewLabelChange: (value: string) => void;
  onAdd: () => void;
  onRemove: (id: number) => void;
  onToggleActive: (id: number, active: boolean) => void;
}) {
  return (
    <>
      {isLoading ? (
        <p className="py-4 text-center text-xs text-muted-foreground">
          Loading leads…
        </p>
      ) : (
        <RecipientList
          recipients={recipients}
          togglingId={togglingId}
          deletingId={deletingId}
          onRemove={onRemove}
          onToggleActive={onToggleActive}
        />
      )}
      <AddRecipientForm
        newEmail={newEmail}
        newLabel={newLabel}
        isAdding={isAdding}
        onNewEmailChange={onNewEmailChange}
        onNewLabelChange={onNewLabelChange}
        onAdd={onAdd}
      />
    </>
  );
}

export function RecipientsPanel({
  recipients,
  recipientsOpen,
  fullRecipients,
  newEmail,
  newLabel,
  isLoading,
  isAdding,
  togglingId,
  deletingId,
  onToggleOpen,
  onToggleFull,
  onNewEmailChange,
  onNewLabelChange,
  onAdd,
  onRemove,
  onToggleActive,
}: RecipientsPanelProps) {
  const activeCount = recipients.filter((r) => r.active).length;
  const bodyProps = {
    recipients,
    newEmail,
    newLabel,
    isLoading,
    isAdding,
    togglingId,
    deletingId,
    onNewEmailChange,
    onNewLabelChange,
    onAdd,
    onRemove,
    onToggleActive,
  };

  return (
    <>
      <Card className="min-w-0 overflow-hidden">
        <CardHeader className="flex flex-row items-center gap-1 space-y-0 overflow-hidden p-4">
          <button
            type="button"
            className="flex min-w-0 flex-1 items-center gap-2 text-left"
            onClick={onToggleOpen}
            aria-expanded={recipientsOpen}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Mail className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1 overflow-hidden">
              <strong className="block truncate text-sm">Emails</strong>
              <small className="block truncate text-xs text-muted-foreground">
                {recipients.length} recipients · {activeCount} active
              </small>
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                !recipientsOpen && "-rotate-90",
              )}
            />
          </button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={() => onToggleFull(true)}
            aria-label="Expand emails"
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
        </CardHeader>
        {recipientsOpen && (
          <CardContent className="min-w-0 overflow-hidden border-t pt-4">
            <RecipientsBody {...bodyProps} />
          </CardContent>
        )}
      </Card>

      <Dialog open={fullRecipients} onOpenChange={onToggleFull}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Emails
              <span className="text-sm font-normal text-muted-foreground">
                · {recipients.length} recipients · {activeCount} active
              </span>
            </DialogTitle>
          </DialogHeader>
          <div className="pt-2">
            <RecipientsBody {...bodyProps} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
