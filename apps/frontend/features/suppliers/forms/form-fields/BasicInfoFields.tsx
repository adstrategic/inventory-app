"use client";

import { Control, Controller } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { CreateSupplierDTO } from "../../schemas/SupplierSchemas";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

interface BasicInfoFieldsProps {
  control: Control<CreateSupplierDTO>;
  isLoading?: boolean;
  mode: "create" | "edit";
}

export function BasicInfoFields({
  control,
  isLoading = false,
}: BasicInfoFieldsProps) {
  return (
    <FieldGroup>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          control={control}
          name="MPDescripcion"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="supplier-mp-descripcion">
                Description *
              </FieldLabel>
              <FieldContent>
                <Input
                  {...field}
                  id="supplier-mp-descripcion"
                  placeholder="Ej: Distribuidora Nacional S.A.S"
                  disabled={isLoading}
                  maxLength={40}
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
          name="MPResponsable"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="supplier-mp-responsable">
                Responsible *
              </FieldLabel>
              <FieldContent>
                <Input
                  {...field}
                  id="supplier-mp-responsable"
                  placeholder="Ej: Carlos Rodríguez"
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
          name="MPDireccion"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="supplier-mp-direccion">Address *</FieldLabel>
              <FieldContent>
                <Input
                  {...field}
                  id="supplier-mp-direccion"
                  placeholder="Ex: 123 Main St"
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
      </div>
    </FieldGroup>
  );
};
