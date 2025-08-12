import { z } from "zod";

// Esquema para la creación de un proveedor
export const crearProveedorSchema = z.object({
  // Basado en tu esquema original
  MPDescripcion: z.string().min(1, "The description is required").max(40),
  MPResponsable: z.string().min(1, "The responsible is required").max(30),
  MPDireccion: z.string().min(1, "The address is required").max(50),
  MPCiudadId: z
    .number({
      required_error: "You need to assign a city",
      invalid_type_error: "You need to assign a city",
    })
    .int()
    .positive("The selected city isn't valid"),
  MPTelefono: z
    .string()
    .min(1, "The phone is required")
    .regex(
      /^\+[1-9]\d{1,14}$/,
      "The phone must have a valid international format (e.g. +573011234567)"
    ),
  MPNro: z.string().regex(/^\d+$/, "Must be a number").min(6).max(13),
  MPCorreo: z.string().email("The email format is invalid"),
  MPRetencion: z.string().max(2).optional().default(""),
});

// Esquema para la actualización (todos los campos son opcionales)
export const actualizarProveedorSchema = crearProveedorSchema.partial();

// Tipos inferidos para usarlos en el servicio y controlador
export type CrearProveedorDto = z.infer<typeof crearProveedorSchema>;
export type ActualizarProveedorDto = z.infer<typeof actualizarProveedorSchema>;
