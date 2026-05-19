"use client";

import { Control, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { PhoneInputField } from "@/components/phone-input/phone-input";
import { PhoneHelp } from "@/components/phone-input/phone-help";
import { CreateSupplierDTO } from "../../schemas/SupplierSchemas";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

interface ContactFieldsProps {
  control: Control<CreateSupplierDTO>;
  isLoading?: boolean;
}

export function ContactFields({
  control,
  isLoading = false,
}: ContactFieldsProps) {
  return (
    <FieldGroup>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          control={control}
          name="MPTelefono1"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="supplier-mp-telefono1">
                Main Phone *
              </FieldLabel>
              <FieldContent>
                <PhoneInputField
                  value={field.value || ""}
                  onChange={field.onChange}
                  placeholder="Ej: +57 301 123 4567"
                  disabled={isLoading}
                />
              </FieldContent>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
              <PhoneHelp />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="MPTelefono2"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="supplier-mp-telefono2">Phone 2</FieldLabel>
              <FieldContent>
                <PhoneInputField
                  value={field.value || ""}
                  onChange={field.onChange}
                  placeholder="Ej: +57 301 123 4567"
                  disabled={isLoading}
                />
              </FieldContent>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
              <PhoneHelp />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="MPCorreo1"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="supplier-mp-correo1">Main Email *</FieldLabel>
              <FieldContent>
                <Input
                  {...field}
                  id="supplier-mp-correo1"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  disabled={isLoading}
                  aria-invalid={fieldState.invalid}
                />
              </FieldContent>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="MPCorreo2"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="supplier-mp-correo2">Email 2</FieldLabel>
              <FieldContent>
                <Input
                  {...field}
                  id="supplier-mp-correo2"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  disabled={isLoading}
                  value={field.value ?? ""}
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
