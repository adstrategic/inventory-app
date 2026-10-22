"use client";

import { useState } from "react";
import {
  Copy,
  Download,
  GripVertical,
  LayoutTemplate,
  Plus,
  Save,
  Send,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { PriceConfig, SelectedProduct } from "../types";
import { SelectedProductRow } from "./SelectedProductRow";

interface ProductComposerProps {
  items: SelectedProduct[];
  productPrices: Record<number, PriceConfig>;
  draggedId: number | null;
  isSaving?: boolean;
  isSending?: boolean;
  isDownloading?: boolean;
  onAdd: (name: string) => void;
  onRemove: (id: number) => void;
  onMove: (id: number, direction: -1 | 1) => void;
  onDrop: (targetId: number) => void;
  onDragStart: (id: number) => void;
  onUpdateName: (id: number, name: string) => void;
  onUpdateQuantity: (id: number, quantity: string) => void;
  onUpdatePrice: (id: number, key: keyof PriceConfig, value: string) => void;
  onSave: () => void;
  onSendPriceList: () => void;
  onDownloadPriceList: () => void;
}

export function ProductComposer({
  items,
  productPrices,
  draggedId,
  isSaving = false,
  isSending = false,
  isDownloading = false,
  onAdd,
  onRemove,
  onMove,
  onDrop,
  onDragStart,
  onUpdateName,
  onUpdateQuantity,
  onUpdatePrice,
  onSave,
  onSendPriceList,
  onDownloadPriceList,
}: ProductComposerProps) {
  const [draftName, setDraftName] = useState("");

  const handleAdd = () => {
    const trimmed = draftName.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setDraftName("");
  };

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 border-b pb-4">
        <div>
          <CardTitle className="text-base">Send content</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter and order the products for this price list.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => toast.message("Coming soon")}
        >
          <LayoutTemplate className="mr-1.5 h-4 w-4" />
          Use template
        </Button>
      </CardHeader>

      <CardContent className="space-y-4 pt-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">Products</span>
          <span className="text-xs text-muted-foreground">
            {items.length} selected
          </span>
        </div>

        <div className="flex gap-2">
          <Input
            value={draftName}
            onChange={(event) => setDraftName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                handleAdd();
              }
            }}
            placeholder="Product name…"
            aria-label="Product name"
            maxLength={200}
            className="flex-1"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="shrink-0"
            disabled={!draftName.trim()}
            onClick={handleAdd}
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Add
          </Button>
        </div>

        <div className="grid gap-2">
          {items.length === 0 ? (
            <p className="rounded-lg border border-dashed py-8 text-center text-sm text-muted-foreground">
              No products yet. Type a product name above to add it.
            </p>
          ) : (
            items.map((product, index) => (
              <SelectedProductRow
                key={product.id}
                product={product}
                index={index}
                total={items.length}
                price={productPrices[product.id]}
                isDragging={draggedId === product.id}
                onDragStart={() => onDragStart(product.id)}
                onDrop={() => onDrop(product.id)}
                onMove={(direction) => onMove(product.id, direction)}
                onRemove={() => onRemove(product.id)}
                onUpdateName={(name) => onUpdateName(product.id, name)}
                onUpdateQuantity={(quantity) =>
                  onUpdateQuantity(product.id, quantity)
                }
                onUpdatePrice={(key, value) =>
                  onUpdatePrice(product.id, key, value)
                }
              />
            ))
          )}
        </div>

        {items.length > 0 && (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <GripVertical className="h-3.5 w-3.5" />
            Drag to reorder products
          </p>
        )}

        <div className="border-t pt-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold">Price per product</span>
            <span className="text-xs text-muted-foreground">Editable</span>
          </div>
          <div className="flex items-start gap-2 rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              Set a fixed price or a price range for each product. The preview
              will show the option you choose.
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Copy className="h-3.5 w-3.5" />
          Save to store order and prices
        </span>
        <div className="flex flex-wrap gap-2 self-end">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isSaving}
            onClick={onSave}
          >
            <Save className="mr-1.5 h-4 w-4" />
            {isSaving ? "Saving…" : "Save catalog"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isDownloading || isSending || items.length === 0}
            onClick={onDownloadPriceList}
          >
            <Download className="mr-1.5 h-4 w-4" />
            {isDownloading ? "Generating…" : "Download PDF"}
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={isSending || items.length === 0}
            onClick={onSendPriceList}
          >
            <Send className="mr-1.5 h-4 w-4" />
            {isSending ? "Sending…" : "Prepare send"}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
