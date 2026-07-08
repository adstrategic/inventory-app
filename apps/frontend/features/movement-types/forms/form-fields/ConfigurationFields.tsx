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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MovementTypeFormData } from "../../schemas/movement-type-schema";
import { TipoPropositoMovkar } from "../../types/server-types";
import { usePropositosDisponibles } from "../../hooks/useMovementTypes";
import { formatPurpose } from "../../lib/utils";

interface ConfigurationFieldsProps {
  control: Control<MovementTypeFormData>;
  isLoading?: boolean;
  mode: "create" | "edit";
  existingPurpose?: TipoPropositoMovkar | null;
  movementTypeId?: number;
}

export function ConfigurationFields({
  control,
  isLoading = false,
  mode,
  existingPurpose,
  movementTypeId,
}: ConfigurationFieldsProps) {
  const { data: availablePurposes, isLoading: isLoadingPurposes } =
    usePropositosDisponibles(
      mode === "edit" && movementTypeId ? movementTypeId : undefined,
    );

  const canEditPurpose =
    mode === "create" ||
    existingPurpose === null ||
    existingPurpose === undefined;

  const tAjusteInventario = useWatch({ control, name: "TAjusteInventario" });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Affects Inventory */}
        <FormField
          control={control}
          name="TAfecta"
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
                <FormLabel>Affects Inventory</FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Requires Recalculation */}
        <FormField
          control={control}
          name="TRecalcular"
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
                <FormLabel>Requires Recalculation of Average Cost</FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {/* Purpose - Show selector when creating or when editing if purpose is null */}
      <div className="space-y-2">
        <FormField
          control={control}
          name="TProposito"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Purpose</FormLabel>
              {mode === "edit" && !canEditPurpose ? (
                <FormControl>
                  <div className="flex items-center h-10 px-3 py-2 text-sm border rounded-md bg-muted">
                    {tAjusteInventario ? (
                      <span className="text-muted-foreground italic">
                        None (optional)
                      </span>
                    ) : existingPurpose ? (
                      <span className="text-muted-foreground">
                        {formatPurpose(existingPurpose)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground italic">
                        No purpose assigned
                      </span>
                    )}
                  </div>
                </FormControl>
              ) : (
                <FormControl>
                  <Select
                    value={
                      tAjusteInventario ? "__NONE__" : field.value || undefined
                    }
                    onValueChange={(value) =>
                      field.onChange(
                        value === "__NONE__"
                          ? undefined
                          : (value as TipoPropositoMovkar),
                      )
                    }
                    disabled={
                      isLoading || isLoadingPurposes || tAjusteInventario
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select purpose (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__NONE__">None (optional)</SelectItem>
                      {availablePurposes?.map((purpose) => (
                        <SelectItem key={purpose} value={purpose}>
                          {formatPurpose(purpose)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
              )}
              <FormMessage />
              {mode === "edit" && !canEditPurpose && (
                <p className="text-xs text-muted-foreground">
                  Purpose cannot be changed after it has been assigned
                </p>
              )}
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
