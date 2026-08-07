"use client";

import { useEffect, useState } from "react";
import { Loader2, StickyNote } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSaveLiquidationNotes } from "../hooks/useLiquidations";

interface Props {
  secuencia: number;
  notes: string | null;
}

const MAX_LENGTH = 1000;

/**
 * Edits the free-text note printed on the liquidation document. Only mounted
 * once the lot is fully liquidated — the same condition the backend enforces.
 */
export function LiquidationNotesDialog({ secuencia, notes }: Props) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(notes ?? "");
  const save = useSaveLiquidationNotes(secuencia);

  // Reset the draft to the saved note whenever the dialog opens, so a cancelled
  // edit doesn't linger.
  useEffect(() => {
    if (open) setValue(notes ?? "");
  }, [open, notes]);

  const handleSave = () => {
    save.mutate(value, {
      onSuccess: () => {
        toast.success("Liquidation notes saved");
        setOpen(false);
      },
      onError: (error) => {
        toast.error(
          error instanceof Error ? error.message : "Failed to save notes",
        );
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <StickyNote className="mr-2 h-4 w-4" />
          {notes?.trim() ? "Edit notes" : "Add notes"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Liquidation notes</DialogTitle>
          <DialogDescription>
            These notes appear at the bottom of the liquidation document and can
            be edited at any time.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="liquidation-notes">Notes</Label>
          <Textarea
            id="liquidation-notes"
            value={value}
            onChange={(e) => setValue(e.target.value.slice(0, MAX_LENGTH))}
            rows={6}
            maxLength={MAX_LENGTH}
            placeholder="Write notes for this liquidation..."
          />
          <p className="text-right text-xs text-muted-foreground">
            {value.length}/{MAX_LENGTH}
          </p>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={save.isPending}
          >
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={save.isPending}>
            {save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
