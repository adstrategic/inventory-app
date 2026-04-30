import { z } from "zod";

export const claseAlmacenSchema = z.object({
  codigo: z.string().length(1, "The code must have 1 character at least."),
  descripcion: z.string().min(1, "The description is required.").max(20),
});

export const actualizarClaseAlmacenSchema = claseAlmacenSchema.partial();

export type ClaseAlmacenDto = z.infer<typeof claseAlmacenSchema>;
export type ActualizarClaseAlmacenDto = z.infer<
  typeof actualizarClaseAlmacenSchema
>;
