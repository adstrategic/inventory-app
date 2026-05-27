"use client";

import { Control, useWatch } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PercentageInput } from "@/components/percentage-input";
import { CurrencyInput } from "@/components/currency-input";
import { ProductFormData } from "../../schemas/product-form-schema";
import { Input } from "@/components/ui/input";
import { NumericFormat } from "react-number-format";
import { numericFormatSelectAllIfZero } from "@/lib/numeric-format";

interface MarginFieldsProps {
  control: Control<ProductFormData>;
  isLoading?: boolean;
}

export function MarginFields({
  control,
  isLoading = false,
}: MarginFieldsProps) {
  // Watch the fields to determine disabled states
  const marginDiscount = useWatch({ control, name: "CKPorcenMargenTopeDesc" });
  const discountLimit = useWatch({ control, name: "CKTopeDescuento" });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Margin Discount Percentage */}
        <FormField
          control={control}
          name="CKPorcenMargenTopeDesc"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Margin Discount Percentage *</FormLabel>
              <FormControl>
                <NumericFormat
                  value={field.value}
                  onValueChange={(values) => {
                    field.onChange(values.floatValue);
                  }}
                  placeholder="0,00"
                  decimalSeparator=","
                  decimalScale={2}
                  disabled={isLoading || discountLimit > 0}
                  max={100}
                  suffix="%"
                  customInput={Input}
                  {...numericFormatSelectAllIfZero(field.value)}
                  // required
                />
              </FormControl>
              <FormMessage />
              {discountLimit > 0 && (
                <p className="text-sm text-muted-foreground">
                  This field is disabled when Discount Limit is set
                </p>
              )}
            </FormItem>
          )}
        />

        {/* Discount Limit */}
        <FormField
          control={control}
          name="CKTopeDescuento"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Discount Limit *</FormLabel>
              <FormControl>
                <NumericFormat
                  value={field.value}
                  onValueChange={(values) => {
                    field.onChange(values.floatValue);
                  }}
                  placeholder="0,00"
                  thousandSeparator="."
                  decimalSeparator=","
                  decimalScale={2}
                  prefix="$"
                  customInput={Input}
                  disabled={isLoading || marginDiscount > 0}
                  {...numericFormatSelectAllIfZero(field.value)}
                  // required
                />
              </FormControl>
              <FormMessage />
              {marginDiscount > 0 && (
                <p className="text-sm text-muted-foreground">
                  This field is disabled when Margin Discount Percentage is set
                </p>
              )}
            </FormItem>
          )}
        />

        {/* Margin Percentage */}
        <FormField
          control={control}
          name="CKPorcenMargen"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Margin Percentage *</FormLabel>
              <FormControl>
                <NumericFormat
                  value={field.value}
                  onValueChange={(values) => {
                    field.onChange(values.floatValue);
                  }}
                  placeholder="0,00"
                  decimalSeparator=","
                  decimalScale={2}
                  max={100}
                  suffix="%"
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
