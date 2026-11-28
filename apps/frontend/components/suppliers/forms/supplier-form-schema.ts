import { Proveedor } from "@/lib/api/proveedores";
import { nullableOptional } from "@/lib/utils";
import { z } from "zod";
import { isValidPhoneNumber } from "react-phone-number-input";

// Supplier form validation schema
export const supplierFormSchema = z.object({
  // Required fields
  MPDescripcion: z
    .string()
    .min(1, "Description is required")
    .max(40, "Description must be 40 characters or less"),

  MPResponsable: z
    .string()
    .min(1, "Responsible is required")
    .max(30, "Responsible must be 30 characters or less"),

  MPDireccion: z
    .string()
    .min(1, "Address is required")
    .max(200, "Address must be 200 characters or less"),

  MPCiudadId: z
    .number({
      required_error: "City is required",
    })
    .min(1, "Please select a valid city"),

  MPTelefono1: z
    .string()
    .min(1, "Phone is required")
    .refine(
      (val) => isValidPhoneNumber(val),
      "Please enter a valid phone number"
    ),

  MPCorreo1: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address")
    .max(100, "Email must be 100 characters or less"),

  MPNro: z
    .string()
    .min(1, "Supplier number is required")
    .regex(/^\d+$/, "Must be a number")
    .refine(
      (val) => val.length >= 6 && val.length <= 13,
      "Must have between 6 and 13 digits"
    ),

  // Optional fields
  MPTelefono2: nullableOptional(
    z
      .string()
      .refine(
        (val) => !val || isValidPhoneNumber(val),
        "Please enter a valid phone number"
      )
  ),

  MPCorreo2: nullableOptional(
    z
      .string()
      .email("Please enter a valid email address")
      .max(100, "Email must be 100 characters or less")
  ),

  MPRetencion: z.enum(["SI", "NO"]).default("NO"),
});

// Infer the type from the schema
export type CreateSupplierData = z.infer<typeof supplierFormSchema>;
export type UpdateSupplierData = Partial<z.infer<typeof supplierFormSchema>>;

// Transform API data to form format (for editing)
export function transformFromApiFormat(apiData: Proveedor): CreateSupplierData {
  return {
    MPDescripcion: apiData.MPDescripcion,
    MPResponsable: apiData.MPResponsable,
    MPDireccion: apiData.MPDireccion,
    MPCiudadId: apiData.ciudad.id,
    MPTelefono1: apiData.MPTelefono1,
    MPTelefono2: apiData.MPTelefono2 || null, // Ensure null (not undefined)
    MPCorreo1: apiData.MPCorreo1,
    MPCorreo2: apiData.MPCorreo2 || null, // Ensure null (not undefined)
    MPNro: apiData.MPNro,
    MPRetencion: (apiData.MPRetencion as "SI" | "NO") || "NO",
  };
}
