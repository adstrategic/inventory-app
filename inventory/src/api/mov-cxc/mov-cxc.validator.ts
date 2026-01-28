import { z } from "zod";

// ===== ESQUEMAS DE VALIDACIÓN =====

// Esquema para listado de credit notes o debit notes
export const listMovCXCSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  search: z.string().optional(),
  fechaDesde: z.coerce.date().optional(),
  fechaHasta: z.coerce.date().optional(),
});

// Esquema para obtener movCXC por secuencia
export const getMovCXCBySecuenciaSchema = z.object({
  secuencia: z.coerce
    .number()
    .int()
    .positive("The sequence must be a positive number"),
});

// ===== TIPOS =====

export type ListMovCXCQuery = z.infer<typeof listMovCXCSchema>;
