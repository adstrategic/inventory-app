import { z } from "zod";

// Esquema básico para validaciones futuras (por ahora solo para listar)
export const listClientesSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().optional(),
});

// Tipos para usar en el resto de la aplicación
export type ListClientesDto = z.infer<typeof listClientesSchema>;
