import { z } from "zod";

export const unidadMedidaSchema = z.object({
  UMNombre: z
    .string({ required_error: "The name/code is required." })
    .min(1, "The name/code cannot be empty.")
    .max(10, "The name/code cannot exceed 10 characters."),
  UMDescripcion: z
    .string({ required_error: "The description is required." })
    .min(1, "The description cannot be empty.")
    .max(30),
});

export const actualizarUnidadMedidaSchema = unidadMedidaSchema.partial();

export type UnidadMedidaDto = z.infer<typeof unidadMedidaSchema>;
export type ActualizarUnidadMedidaDto = z.infer<
  typeof actualizarUnidadMedidaSchema
>;
