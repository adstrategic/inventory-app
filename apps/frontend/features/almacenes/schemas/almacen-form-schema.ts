import { Almacen } from "../types/server-types";
import { z } from "zod";
import { isValidPhoneNumber } from "react-phone-number-input";

// Almacen form validation schema
export const almacenFormSchema = z.object({
  // Required fields
  ALCiudadId: z
    .number({
      required_error: "City is required",
    })
    .min(1, "Please select a valid city"),

  ALNombre: z
    .string()
    .min(1, "Name is required")
    .max(50, "Name must be 50 characters or less"),

  ALResponsable: z
    .string()
    .min(1, "Responsible person is required")
    .max(50, "Responsible person must be 50 characters or less"),

  ALDireccion: z
    .string()
    .min(1, "Address is required")
    .max(200, "Address must be 200 characters or less"),

  // Optional phone field
  ALTelefono: z
    .string()
    .optional()
    .refine(
      (val) => !val || isValidPhoneNumber(val || ""),
      "Please enter a valid phone number"
    ),
});

// Infer the type from the schema
export type AlmacenFormData = z.infer<typeof almacenFormSchema>;
export type ActualizarAlmacenData = Partial<z.infer<typeof almacenFormSchema>>;

// Transform API data to form format (for editing)
export function transformFromApiFormat(apiData: Almacen): AlmacenFormData {
  return {
    ALCiudadId: apiData.ALCiudadId,
    ALNombre: apiData.ALNombre,
    ALResponsable: apiData.ALResponsable,
    ALDireccion: apiData.ALDireccion,
    ALTelefono: apiData.ALTelefono || "",
  };
}

