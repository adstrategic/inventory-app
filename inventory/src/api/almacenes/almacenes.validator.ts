import { z } from "zod";

export const almacenSchema = z.object({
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
  ALDireccion: z.string().min(1).max(50),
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

export const actualizarAlmacenSchema = almacenSchema.partial();

export type CrearAlmacenDto = z.infer<typeof almacenSchema>;
export type ActualizarAlmacenDto = z.infer<typeof actualizarAlmacenSchema>;
