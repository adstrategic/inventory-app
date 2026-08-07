import { nullableOptional } from "@/lib/utils";
import { Producto } from "../types/server-types";
import { z } from "zod";
import { zodInputStringPipe } from "@/lib/schemas/numberParse";

// Product form validation schema
export const productFormSchema = z.object({
  CKGrupoId: z
    .number({
      required_error: "Group is required",
    })
    .int()
    .positive("Group is required"),

  CKUnidadMedidaId: z
    .number({
      required_error: "Unit is required",
    })
    .int()
    .positive("Unit is required"),
  CKDescripcion: z
    .string({ required_error: "Description is required" })
    .trim()
    .min(1, "Description is required")
    .max(40, "Description cannot exceed 40 characters"),

  CKOrigenId: z
    .number({ required_error: "Origin country is required." })
    .int()
    .positive("Origin country is required."),

  CKPrecioPublico: z
    .number({
      required_error: "Public price is required",
    })
    .nonnegative("Public price cannot be negative"),

  CKPrecioVenta1: z
    .number({
      required_error: "Sale price 1 is required",
    })
    .nonnegative("Sale price 1 cannot be negative"),

  CKPrecioVenta2: z
    .number({
      required_error: "Sale price 2 is required",
    })
    .nonnegative("Sale price 2 cannot be negative"),

  CKPesoPromedioKg: zodInputStringPipe(
    z
      .number({
        required_error: "Average weight in KG is required",
      })
      .nonnegative("Average weight in KG cannot be negative"),
  ),

  CKPorcenMargen: z
    .number({
      required_error: "Margin percentage is required",
    })
    .nonnegative("Margin percentage must be 0 or greater")
    .max(100, "Margin percentage cannot exceed 100"),

  CKPorcenMargenTopeDesc: z
    .number({
      required_error: "Margin discount percentage is required",
    })
    .nonnegative("Margin discount percentage must be 0 or greater")
    .max(100, "Margin discount percentage cannot exceed 100")
    .default(0),

  CKTopeDescuento: z
    .number({
      required_error: "Discount limit is required",
    })
    .nonnegative("Discount limit must be 0 or greater")
    .default(0),

  CKIva: z
    .number()
    .nonnegative("VAT must be 0 or greater")
    .max(100, "VAT cannot exceed 100")
    .default(0),

  CKExento: z.boolean().default(false),
});

// Infer the type from the schema
export type ProductFormData = z.infer<typeof productFormSchema>;
export type ActualizarProductoData = Partial<z.infer<typeof productFormSchema>>;

// Transform API data to form format (for editing)
export function transformFromApiFormat(apiData: Producto): ProductFormData {
  return {
    CKGrupoId: apiData.CKGrupoId,
    CKDescripcion: apiData.CKDescripcion,
    CKOrigenId: apiData.CKOrigenId,
    CKUnidadMedidaId: apiData.CKUnidadMedidaId,
    CKPrecioPublico: Number(apiData.CKPrecioPublico),
    CKPrecioVenta1: Number(apiData.CKPrecioVenta1),
    CKPrecioVenta2: Number(apiData.CKPrecioVenta2),
    CKPesoPromedioKg: Number(apiData.CKPesoPromedioKg),
    CKPorcenMargen: Number(apiData.CKPorcenMargen),
    CKPorcenMargenTopeDesc: Number(apiData.CKPorcenMargenTopeDesc),
    CKTopeDescuento: Number(apiData.CKTopeDescuento),
    CKIva: Number(apiData.CKIva),
    CKExento: apiData.CKExento,
  };
}
