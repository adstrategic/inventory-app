import { z } from "zod";

export const listCatalogoGastosSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  search: z.string().optional(),
});

// Esquema para obtener un gasto por secuencia
export const getCatalogoGastoBySecuenciaSchema = z.object({
  secuencia: z.coerce
    .number()
    .int()
    .positive("The sequence must be a positive number"),
});

export const crearCatalogoGastoSchema = z.object({
  CGDescripcion: z
    .string({ required_error: "Description is required" })
    .trim()
    .min(1, "Description is required")
    .max(40, "Description cannot exceed 40 characters"),
  CGPrecioPublico: z
    .number({ required_error: "Public price is required" })
    .nonnegative("Public price cannot be negative"),
});

export const actualizarCatalogoGastoSchema = {
  params: z.object({
    id: z.coerce.number().int().positive("The ID must be a positive number"),
  }),
  body: crearCatalogoGastoSchema.partial(),
};

// Esquema para la eliminación
export const eliminarCatalogoGastoSchema = z.object({
  id: z.coerce.number().int().positive("The ID must be a positive number"),
});

// ===== DTOs (para el servicio) =====

export type CrearCatalogoGastoDto = z.infer<typeof crearCatalogoGastoSchema>;
export type ActualizarCatalogoGastoDto = z.infer<
  typeof actualizarCatalogoGastoSchema.body
>;
