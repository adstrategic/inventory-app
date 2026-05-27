"use client";

import { Control } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { GroupSelector } from "../../selectors/GroupSelector";
import { UnitSelector } from "../../selectors/UnitSelector";
import { ProductFormData } from "../../schemas/product-form-schema";
import type { Producto } from "../../types/server-types";
import { PaisSelector } from "@/components/shared/selectors/PaisSelector";
import { NumericFormat } from "react-number-format";
import { numericFormatSelectAllIfZero } from "@/lib/numeric-format";

interface BasicInfoFieldsProps {
  control: Control<ProductFormData>;
  isLoading?: boolean;
  mode: "create" | "edit";
  initialData?: Producto;
}

export function BasicInfoFields({
  control,
  isLoading = false,
  mode,
  initialData,
}: BasicInfoFieldsProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Group Selector */}
        <FormField
          control={control}
          name="CKGrupoId"
          render={({ field }) => (
            <GroupSelector
              field={field}
              initialGroup={initialData?.grupo || null}
              disabled={mode === "edit" || isLoading}
            />
          )}
        />

        {/* Unit Selector */}
        <FormField
          control={control}
          name="CKUnidadMedidaId"
          render={({ field }) => (
            <UnitSelector
              field={field}
              initialUnit={initialData?.unidadDeMedida || null}
              disabled={mode === "edit" || isLoading}
            />
          )}
        />

        {/* Description */}
        <FormField
          control={control}
          name="CKDescripcion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description *</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ex: Premium Cleaning Product"
                  disabled={isLoading}
                  maxLength={40}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Origin */}
        <FormField
          control={control}
          name="CKOrigenId"
          render={({ field }) => (
            <PaisSelector
              value={field.value}
              onChange={(id) => field.onChange(id ?? 0)}
              initialPais={initialData?.origenPais || null}
              label="Origin *"
              disabled={isLoading}
            />
          )}
        />

        {/* Average Weight KG */}
        <FormField
          control={control}
          name="CKPesoPromedioKg"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Average Weight (KG) *</FormLabel>
              <FormControl>
                <NumericFormat
                  value={field.value}
                  onValueChange={(values) => {
                    field.onChange(values.floatValue);
                  }}
                  placeholder="0,00"
                  disabled={isLoading}
                  thousandSeparator="."
                  decimalSeparator=","
                  decimalScale={2}
                  customInput={Input}
                  required
                  {...numericFormatSelectAllIfZero(field.value)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
