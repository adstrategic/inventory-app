"use client";

import { Control, useFormContext, useWatch } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { MovementTypeFormData } from "../../schemas/movement-type-schema";

interface RequirementsFieldsProps {
  control: Control<MovementTypeFormData>;
  isLoading?: boolean;
}

export function RequirementsFields({
  control,
  isLoading = false,
}: RequirementsFieldsProps) {
  const form = useFormContext<MovementTypeFormData>();

  const tAjusteInventario = useWatch({ control, name: "TAjusteInventario" });

  const applyInventoryAdjustmentConstraints = (checked: boolean) => {
    if (!checked) return;

    form.setValue("TPedido", false);
    form.setValue("TFactura", false);
    form.setValue("TProv", false);
    form.setValue("TCliente", false);
    form.setValue("TRequiere", false);
    form.setValue("TRecalcular", false);
    form.setValue("TProposito", undefined);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Requires Supplier */}
        <FormField
          control={control}
          name="TProv"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isLoading || tAjusteInventario}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Requires Supplier</FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Requires Client */}
        <FormField
          control={control}
          name="TCliente"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isLoading || tAjusteInventario}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Requires Client</FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Inventory Adjustment */}
        <FormField
          control={control}
          name="TAjusteInventario"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 col-span-full">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => {
                    const value = checked === true;
                    field.onChange(value);
                    applyInventoryAdjustmentConstraints(value);
                  }}
                  disabled={isLoading}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Inventory Adjustment</FormLabel>
                <p className="text-sm text-muted-foreground">
                  Stock correction movement — no cost required; will not block month-end closing.
                </p>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
