"use client";

import { useState, useEffect, useMemo } from "react";
import { Control, FieldArrayWithId, UseFormSetValue } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Plus, Package } from "lucide-react";
import { DispatchOrderItemsTable } from "./DispatchOrderItemsTable";
import type { DispatchOrderFormData } from "../../schemas/dispatch-order-schema";
import { DispatchOrder } from "../../types/server-types";
import { cn } from "@/lib/utils";

interface DispatchOrderItemsSectionProps {
  orderId: number;
  fields: FieldArrayWithId<DispatchOrderFormData, "dispatchOrderU", "id">[];
  control: Control<DispatchOrderFormData>;
  setValue: UseFormSetValue<DispatchOrderFormData>;
  DOGPago: "CONTADO" | "CANJE" | "CREDITO";
  details?: DispatchOrder["dispatchOrderU"];
  onAppend: () => void;
  onRemove: (index: number) => void;
  itemsError?: { message?: string };
  isEmitted?: boolean;
}

/**
 * Component responsible for rendering the dispatch order items section.
 * Single Responsibility: Items section UI presentation
 */
export function DispatchOrderItemsSection({
  orderId,
  fields,
  control,
  setValue,
  DOGPago,
  details,
  onAppend,
  onRemove,
  itemsError,
  isEmitted = false,
}: DispatchOrderItemsSectionProps) {
  // Local state for manual lot selection mode
  // Initialize based on existing items if any are in manual mode, otherwise default to AUTOMATICO
  const initialMode =
    details && details.length > 0
      ? details[details.length - 1].DOUModoSalida
      : "AUTOMATICO";

  const [manualLotSelection, setManualLotSelection] = useState<
    "MANUAL" | "AUTOMATICO"
  >(initialMode);

  // Clear all DOULote fields when manual selection is turned OFF

  const handleToggleChange = (checked: boolean) => {
    const newMode = checked ? "MANUAL" : "AUTOMATICO";
    setManualLotSelection(newMode);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Dispatch Order Items</CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                id="manual-lot-selection"
                checked={manualLotSelection === "MANUAL"}
                onCheckedChange={handleToggleChange}
              />
              <Label
                htmlFor="manual-lot-selection"
                className={cn(
                  "flex items-center gap-2 cursor-pointer",
                  manualLotSelection === "MANUAL" && "font-medium"
                )}
              >
                <Package className="h-4 w-4" />
                {manualLotSelection === "MANUAL"
                  ? "Manual Selection"
                  : "Automatic Selection"}
              </Label>
              {manualLotSelection === "MANUAL" && (
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  Active
                </span>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onAppend}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <DispatchOrderItemsTable
          orderId={orderId}
          fields={fields}
          control={control}
          setValue={setValue}
          onRemove={onRemove}
          DOGPago={DOGPago}
          details={details}
          manualLotSelection={manualLotSelection}
          isEmitted={isEmitted}
        />
        {itemsError && (
          <p className="text-sm text-destructive mt-2">{itemsError.message}</p>
        )}
      </CardContent>
    </Card>
  );
}
