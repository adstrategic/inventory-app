"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ProductoSelector } from "@/components/shared/selectors/producto-selector";
import { Loader2, Tag } from "lucide-react";
import type { Producto } from "@/features/products";

interface DispatchAsProductCellProps {
  /** Currently saved substitution, or null when the line ships as itself. */
  currentProduct: Producto | null;
  /** The line's real product — it cannot also be its own substitute. */
  ownProductId: number;
  ownProductName: string;
  disabled: boolean;
  isUpdating: boolean;
  onSave: (productId: number | null) => Promise<void>;
}

/**
 * Lets the user say "pick this product, but print that one's description".
 *
 * The choice is a catalog product rather than free text so client documents can merge
 * lines on product identity instead of matching strings.
 */
export function DispatchAsProductCell({
  currentProduct,
  ownProductId,
  ownProductName,
  disabled,
  isUpdating,
  onSave,
}: DispatchAsProductCellProps) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Producto | null>(currentProduct);
  const [isSaving, setIsSaving] = useState(false);

  // Re-seed the draft whenever the dialog opens, so cancelling truly discards.
  useEffect(() => {
    if (open) {
      setSelected(currentProduct);
    }
  }, [open, currentProduct]);

  const isOwnProduct = selected?.CKId === ownProductId;

  const save = async (productId: number | null) => {
    setIsSaving(true);
    try {
      await onSave(productId);
      setOpen(false);
    } catch {
      // executeFieldUpdate already surfaced the error on the field and in a toast;
      // keep the dialog open so the user can correct the choice.
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className="h-auto w-full justify-start px-2 py-1 text-left font-normal"
      >
        {isUpdating ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : currentProduct ? (
          <span className="flex items-center gap-1.5">
            <Tag className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span className="truncate">{currentProduct.CKDescripcion}</span>
          </span>
        ) : (
          <span className="text-muted-foreground">Pick (optional)</span>
        )}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Dispatch as another product</DialogTitle>
            <DialogDescription>
              The warehouse still picks{" "}
              <span className="font-medium">{ownProductName}</span>. The client&apos;s
              dispatch order and invoice will show the product you choose here instead.
            </DialogDescription>
          </DialogHeader>

          <ProductoSelector
            field={{
              value: selected?.CKId,
              onChange: () => {
                // Selection is captured through onProductSelect, which carries the
                // whole product; this only satisfies the selector's field contract.
              },
            }}
            initialProduct={currentProduct}
            onProductSelect={(producto) => setSelected(producto)}
            label="Dispatch as"
            placeholder="Select product..."
            showLabel
          />

          {isOwnProduct && (
            <p className="text-sm text-destructive">
              Pick a different product — a line cannot be dispatched as itself.
            </p>
          )}

          <DialogFooter className="gap-2 sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              disabled={!currentProduct || isSaving}
              onClick={() => save(null)}
            >
              Remove substitution
            </Button>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={!selected || isOwnProduct || isSaving}
                onClick={() => selected && save(selected.CKId)}
              >
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
