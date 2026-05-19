"use client";

import { Control, Controller } from "react-hook-form";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreateSupplierDTO } from "../../schemas/SupplierSchemas";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

interface BusinessTermsFieldsProps {
  control: Control<CreateSupplierDTO>;
  isLoading?: boolean;
  mode: "create" | "edit";
}

export function BusinessTermsFields({
  control,
  isLoading = false,
  mode,
}: BusinessTermsFieldsProps) {
  return (
    <FieldGroup>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          control={control}
          name="MPRetencion"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="supplier-mp-retencion">
                Retention
              </FieldLabel>
              <FieldContent>
                <Select
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isLoading}
                >
                  <SelectTrigger
                    id="supplier-mp-retencion"
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue placeholder="Retention applies?" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NO">No</SelectItem>
                    <SelectItem value="SI">Yes</SelectItem>
                  </SelectContent>
                </Select>
              </FieldContent>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="MPNro"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="supplier-mp-nro">
                Supplier Number *
              </FieldLabel>
              <FieldContent>
                <Input
                  {...field}
                  id="supplier-mp-nro"
                  type="text"
                  placeholder="Ej: 103105247896"
                  disabled={isLoading || mode === "edit"}
                  aria-invalid={fieldState.invalid}
                />
              </FieldContent>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />
      </div>
    </FieldGroup>
  );
}
