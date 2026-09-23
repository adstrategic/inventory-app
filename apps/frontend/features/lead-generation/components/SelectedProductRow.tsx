"use client";

import {
  ArrowDown,
  ArrowUp,
  DollarSign,
  GripVertical,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import type { PriceConfig, SelectedProduct } from "../types";

function ProductThumb({ product }: { product: SelectedProduct }) {
  return (
    <div
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-sm font-bold"
      style={{
        backgroundColor: product.color,
        color: "rgba(40,60,55,0.65)",
      }}
      aria-hidden
    >
      {product.name.slice(0, 1).toUpperCase()}
    </div>
  );
}

interface SelectedProductRowProps {
  product: SelectedProduct;
  index: number;
  total: number;
  price: PriceConfig | undefined;
  isDragging: boolean;
  onDragStart: () => void;
  onDrop: () => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
  onUpdatePrice: (key: keyof PriceConfig, value: string) => void;
}

export function SelectedProductRow({
  product,
  index,
  total,
  price,
  isDragging,
  onDragStart,
  onDrop,
  onMove,
  onRemove,
  onUpdatePrice,
}: SelectedProductRowProps) {
  const mode = price?.mode ?? "fixed";

  return (
    <div
      className={cn(
        "relative flex flex-wrap items-center gap-3 rounded-lg border bg-card p-3 transition-opacity",
        isDragging && "opacity-50",
      )}
      draggable
      onDragStart={onDragStart}
      onDragOver={(event) => event.preventDefault()}
      onDrop={onDrop}
    >
      <GripVertical
        className="h-4 w-4 shrink-0 cursor-grab text-muted-foreground"
        aria-hidden
      />
      <ProductThumb product={product} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{product.name}</p>
        <p className="text-xs text-muted-foreground">
          {product.sku}
          <span className="mx-1.5 inline-block h-1 w-1 rounded-full bg-muted-foreground/40 align-middle" />
          {product.category}
        </p>
      </div>

      <div className="flex w-full flex-wrap items-end gap-2 pl-7 sm:w-auto sm:pl-0 lg:min-w-[220px]">
        <div className="space-y-1">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Price type
          </span>
          <ToggleGroup
            type="single"
            size="sm"
            variant="outline"
            value={mode}
            onValueChange={(value) => {
              if (value === "fixed" || value === "range") {
                onUpdatePrice("mode", value);
              }
            }}
            aria-label={`Price type for ${product.name}`}
          >
            <ToggleGroupItem value="fixed" className="px-2.5 text-xs">
              Fixed
            </ToggleGroupItem>
            <ToggleGroupItem value="range" className="px-2.5 text-xs">
              Range
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {mode === "range" ? (
          <>
            <label className="space-y-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Min
              </span>
              <div className="relative">
                <DollarSign className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="h-8 w-24 pl-7 text-sm"
                  value={price?.min ?? ""}
                  onChange={(event) => onUpdatePrice("min", event.target.value)}
                  inputMode="decimal"
                  placeholder="0.00"
                  aria-label={`Minimum price for ${product.name}`}
                />
              </div>
            </label>
            <label className="space-y-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Max
              </span>
              <div className="relative">
                <DollarSign className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="h-8 w-24 pl-7 text-sm"
                  value={price?.max ?? ""}
                  onChange={(event) => onUpdatePrice("max", event.target.value)}
                  inputMode="decimal"
                  placeholder="0.00"
                  aria-label={`Maximum price for ${product.name}`}
                />
              </div>
            </label>
          </>
        ) : (
          <label className="space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Price
            </span>
            <div className="relative">
              <DollarSign className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="h-8 w-28 pl-7 text-sm"
                value={price?.fixed ?? ""}
                onChange={(event) =>
                  onUpdatePrice("fixed", event.target.value)
                }
                inputMode="decimal"
                aria-label={`Price for ${product.name}`}
              />
            </div>
          </label>
        )}
      </div>

      <div className="ml-auto flex gap-0.5">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => onMove(-1)}
          disabled={index === 0}
          aria-label="Move up"
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => onMove(1)}
          disabled={index === total - 1}
          aria-label="Move down"
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-destructive hover:text-destructive"
          onClick={onRemove}
          aria-label={`Remove ${product.name}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

export { ProductThumb };
