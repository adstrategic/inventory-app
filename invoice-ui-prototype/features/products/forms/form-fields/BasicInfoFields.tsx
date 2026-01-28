"use client";

import { Control } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { GroupSelector } from "../../selectors/GroupSelector";
import { UnitSelector } from "../../selectors/UnitSelector";
import { ProductoSelector } from "@/components/shared/selectors/producto-selector";
import { ProductFormData } from "../../schemas/product-form-schema";
import type { Producto } from "../../types/server-types";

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
          name="CKOrigen"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Origin *</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ex: USA"
                  disabled={isLoading}
                  maxLength={20}
                  {...field}
                  value={field.value || ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {/* Parent Product (Variant of) */}
      <FormField
        control={control}
        name="CKProductoPadreId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Parent Product (Variant of)</FormLabel>
            <FormControl>
              <ProductoSelector
                field={{
                  value: field.value ?? undefined,
                  onChange: (value) => field.onChange(value ?? null),
                }}
                initialProduct={
                  initialData?.productoPadre
                    ? {
                        ...initialData.productoPadre,
                        CKId: initialData.CKProductoPadreId!,
                        // Add other required fields for Producto type
                        CKOrganizacionId: initialData.CKOrganizacionId,
                        CKOrgSecuencia: initialData.productoPadre.CKOrgSecuencia,
                        CKGrupoId: initialData.CKGrupoId,
                        CKCodigo: 0, // Not needed for display
                        CKUnidadMedidaId: initialData.CKUnidadMedidaId,
                        CKPrecioPublico: 0,
                        CKPrecioVenta1: 0,
                        CKPrecioVenta2: 0,
                        CKPorcenMargen: 0,
                        CKTopeDescuento: 0,
                        CKPorcenMargenTopeDesc: 0,
                        CKIva: 0,
                        CKExento: false,
                        grupo: initialData.grupo,
                        unidadDeMedida: initialData.unidadDeMedida,
                        variantes: [],
                      }
                    : null
                }
                parentOnly={true}
                allowNone={true}
                label=""
                placeholder="Select parent product..."
                searchPlaceholder="Search parent product..."
              />
            </FormControl>
            <FormDescription>
              Select a parent product if this is a variant (e.g., Tahiti lime 125gr is a variant of Tahiti lime).
              Variants of the same parent can share lot numbers during inventory entries.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
