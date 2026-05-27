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
import { Checkbox } from "@/components/ui/checkbox";
import { ProductFormData } from "../../schemas/product-form-schema";
import { Input } from "@/components/ui/input";
import { NumericFormat } from "react-number-format";
import { numericFormatSelectAllIfZero } from "@/lib/numeric-format";

interface TaxFieldsProps {
  control: Control<ProductFormData>;
  isLoading?: boolean;
}

export function TaxFields({ control, isLoading = false }: TaxFieldsProps) {
  // Watch the exempt field to determine disabled state
  const exempt = useWatch({ control, name: "CKExento" });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* VAT */}
        <FormField
          control={control}
          name="CKIva"
          render={({ field }) => (
            <FormItem>
              <FormLabel>VAT *</FormLabel>
              <FormControl>
                <NumericFormat
                  value={field.value}
                  onValueChange={(values) => {
                    field.onChange(values.floatValue);
                  }}
                  placeholder="0,00"
                  decimalSeparator=","
                  decimalScale={2}
                  disabled={isLoading || exempt}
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

        {/* Exempt */}
        <FormField
          control={control}
          name="CKExento"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tax Exempt</FormLabel>
              <FormControl>
                <div className="flex items-center space-x-2 pt-8">
                  <Checkbox
                    id="CKExento"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={isLoading}
                  />
                  <label
                    htmlFor="CKExento"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Exempt?
                  </label>
                </div>
              </FormControl>
              <FormMessage />
              {exempt && (
                <p className="text-sm text-muted-foreground">
                  VAT field is disabled when product is exempt
                </p>
              )}
            </FormItem>
          )}
        />
      </div>
    </div>
  );
}
