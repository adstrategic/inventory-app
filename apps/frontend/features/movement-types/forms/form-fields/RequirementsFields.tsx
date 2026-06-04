"use client";

import { Control, useWatch } from "react-hook-form";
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
  // Watch TPedido and TRequiere to implement mutual exclusion
  const tPedido = useWatch({ control, name: "TPedido" });
  const tRequiere = useWatch({ control, name: "TRequiere" });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Requires Client Purchase Order */}
        <FormField
          control={control}
          name="TPedido"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isLoading || tRequiere}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Requires Client Purchase Order</FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Requires Invoice */}
        <FormField
          control={control}
          name="TFactura"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isLoading}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Requires Invoice</FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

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
                  disabled={isLoading}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Requires Supplier</FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Requires Supplier Purchase Order */}
        <FormField
          control={control}
          name="TRequiere"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isLoading || tPedido}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Requires Supplier Purchase Order</FormLabel>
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
                  onCheckedChange={field.onChange}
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
