import { z } from "zod";

export const getPackageListBySecuenciaSchema = z.object({
  secuencia: z.coerce
    .number()
    .int()
    .positive("The sequence must be a positive number"),
});

// One reception line: a product line of the purchase order plus the quantity
// that physically arrived. No costs — costing happens at invoice time.
const packageListLineSchema = z.object({
  POUId: z.coerce.number().int().positive(),
  cantidad: z
    .number({ required_error: "Received quantity is required" })
    .positive("Received quantity must be greater than 0")
    .max(9999999.99, "Received quantity is too high"),
});

export const registrarPackageListSchema = z.object({
  PLGNro: z
    .number({ required_error: "Package list number is required" })
    .int("Package list number must be a whole number")
    .positive("Package list number must be greater than 0"),
  PLGFechaRecepcion: z.coerce.date({
    required_error: "Reception date is required",
  }),
  PLGObservaciones: z
    .string()
    .max(255, "Notes must be 255 characters or less")
    .nullish(),
  lineas: z
    .array(packageListLineSchema)
    .min(1, "At least one line is required"),
});

export type RegistrarPackageListDto = z.infer<
  typeof registrarPackageListSchema
>;
export type PackageListLineDto = z.infer<typeof packageListLineSchema>;
