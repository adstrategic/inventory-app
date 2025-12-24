"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import type { ReturnItem } from "../types/server-types";
import { cn } from "@/lib/utils";

interface DispatchOrderReturnItemRowProps {
  item: ReturnItem;
  onUpdate: (itemId: number, cantidadDevuelta: number) => Promise<void>;
  isUpdatingProp: boolean;
}

export function DispatchOrderReturnItemRow({
  item,
  onUpdate,
  isUpdatingProp,
}: DispatchOrderReturnItemRowProps) {
  const [localCantidad, setLocalCantidad] = useState(item.cantidadADevolver);
  const [isUpdatingField, setIsUpdatingField] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const previousValueRef = useRef<number>(item.cantidadADevolver);

  // Update local state when item changes
  useEffect(() => {
    setLocalCantidad(item.cantidadADevolver);
    previousValueRef.current = item.cantidadADevolver;
  }, [item.cantidadADevolver]);

  // Calculate available quantity
  const cantidadDisponible = item.cantidadDespachada - item.cantidadYaDevuelta;

  // Validate quantity
  const validateQuantity = (value: number): string | null => {
    if (value < 0) {
      return "Quantity cannot be negative";
    }
    if (value > cantidadDisponible) {
      return `Cannot return more than available (${cantidadDisponible})`;
    }
    return null;
  };

  // Handle input change with debounce
  const handleQuantityChange = useCallback(
    (value: number) => {
      setLocalCantidad(value);

      // Clear previous timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Validate immediately
      const validationError = validateQuantity(value);
      setError(validationError);

      // If validation fails, don't update
      if (validationError) {
        return;
      }

      // Debounce the update (600ms)
      debounceTimerRef.current = setTimeout(async () => {
        // Skip if value hasn't changed
        if (value === previousValueRef.current) {
          return;
        }

        setIsUpdatingField(true);
        try {
          // Calculate total returned quantity (existing + new)
          const totalDevuelto = item.cantidadYaDevuelta + value;
          await onUpdate(item.DOUId, totalDevuelto);
          previousValueRef.current = value;
          setError(null);
        } catch (error: any) {
          // Revert to previous value on error
          setLocalCantidad(previousValueRef.current);
          setError(error.message || "Failed to update returned quantity");
        } finally {
          setIsUpdatingField(false);
        }
      }, 600);
    },
    [item, onUpdate, cantidadDisponible]
  );

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const hasError = error !== null;
  const isUpdating = isUpdatingField || isUpdatingProp;

  return (
    <TableRow>
      <TableCell className="font-medium">{item.productoNombre}</TableCell>
      <TableCell className="text-muted-foreground">Lot {item.lote}</TableCell>
      <TableCell>
        <div className="relative">
          <Input
            type="number"
            min="0"
            max={cantidadDisponible}
            value={localCantidad}
            onChange={(e) => {
              const value = parseFloat(e.target.value) || 0;
              handleQuantityChange(value);
            }}
            disabled={isUpdating}
            className={cn(
              "w-24",
              hasError && "border-destructive focus-visible:ring-destructive"
            )}
          />
          {isUpdating && (
            <Loader2 className="absolute right-2 top-2 h-4 w-4 animate-spin text-muted-foreground" />
          )}
        </div>
        {hasError && <p className="text-xs text-destructive mt-1">{error}</p>}
        {!hasError && cantidadDisponible > 0 && (
          <p className="text-xs text-muted-foreground mt-1">
            Available: {cantidadDisponible}
          </p>
        )}
      </TableCell>
    </TableRow>
  );
}
