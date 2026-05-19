"use client";

import { Control, Controller } from "react-hook-form";
import { CiudadSelector } from "@/components/shared/selectors/ciudad-selector";
import { ciudadForSelector } from "@/components/shared/selectors/ciudad-for-selector";
import {
  CreateSupplierDTO,
  SupplierResponse,
} from "../../schemas/SupplierSchemas";

interface LocationFieldsProps {
  control: Control<CreateSupplierDTO>;
  initialData?: SupplierResponse;
  isLoading?: boolean;
}

export function LocationFields({
  control,
  initialData,
  isLoading = false,
}: LocationFieldsProps) {
  const initialCiudad = initialData?.ciudad
    ? ciudadForSelector(initialData.ciudad)
    : null;

  return (
    <Controller
      control={control}
      name="MPCiudadId"
      render={({ field, fieldState }) => (
        <CiudadSelector
          field={field}
          fieldState={fieldState}
          initialCiudad={initialCiudad}
          label="City *"
          id="supplier-mp-ciudad-id"
          disabled={isLoading}
        />
      )}
    />
  );
}
