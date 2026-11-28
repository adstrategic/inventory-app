import { z } from "zod";

// ===== ESQUEMAS DE VALIDACIÓN (para middleware) =====

// Esquema para listado de almacenes
export const listAlmacenesSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  search: z.string().optional(),
});

// Esquema para obtener almacén por secuencia
export const getAlmacenBySecuenciaSchema = z.object({
  secuencia: z.coerce
    .number()
    .int()
    .positive("The sequence must be a positive number"),
});

export const getAlmacenByIdSchema = z.object({
  id: z.coerce.number().int().positive("The ID must be a positive number"),
});

export const crearAlmacenSchema = z.object({
  // codigo: z.string().min(1).max(3),
  ALCiudadId: z
    .number({
      required_error: "You need to assign a city",
      invalid_type_error: "You need to assign a city",
    })
    .int()
    .positive("The selected city isn't valid"),
  ALNombre: z.string().min(1).max(50),
  ALResponsable: z.string().min(1).max(50),
  ALDireccion: z.string().min(1).max(200),
  ALTelefono: z
    .string()
    .min(1, "The phone is required")
    .regex(
      /^\+[1-9]\d{1,14}$/,
      "The phone must have a valid international format (e.g. +573011234567)"
    ),
  // ALCuentaContable: z.string().max(10),
  // ALClaseId: z.number().int().positive(),
});

export const actualizarAlmacenSchema = crearAlmacenSchema.partial();

// ===== DTOs (para el servicio) =====

export type CrearAlmacenDto = z.infer<typeof crearAlmacenSchema>;
export type ActualizarAlmacenDto = z.infer<typeof actualizarAlmacenSchema>;
