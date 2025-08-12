import { z } from "zod";

// Esquema para la creación
export const crearGrupoSchema = z.object({
  GNro: z.coerce
    .number({ required_error: "The group number is required." })
    .int()
    .min(1, "The group number must be greater than 0.")
    .max(999, "The group number cannot exceed 999."),

  GDescripcion: z
    .string({ required_error: "The description is required." })
    .min(1, "The description cannot be empty.")
    .max(30),
});

// Esquema para la actualización (campos opcionales)
export const actualizarGrupoSchema = crearGrupoSchema.partial();

// Tipos para usar en el resto de la aplicación
export type CrearGrupoDto = z.infer<typeof crearGrupoSchema>;
export type ActualizarGrupoDto = z.infer<typeof actualizarGrupoSchema>;
