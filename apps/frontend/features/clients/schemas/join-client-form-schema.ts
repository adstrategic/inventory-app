import { z } from "zod";
import { nullableOptional } from "@/lib/utils";

export const joinClientFormSchema = z.object({
  CNitCedula: z
    .string()
    .min(1, "NIT/ID is required")
    .max(40, "NIT/ID is too long"),

  CRazonSocial: z
    .string()
    .min(1, "Legal business name is required")
    .max(30, "Max 30 characters (database limit)"),

  CNombreCliente: z
    .string()
    .min(1, "Individual responsible name is required")
    .max(200, "Name is too long"),

  CDireccion: z
    .string()
    .min(1, "Physical address is required")
    .max(30, "Max 30 characters (database limit)"),

  CCiudadId: z.coerce.number().int().min(1, "Select a city"),

  CTelefono1: z
    .string()
    .min(1, "Primary phone is required")
    .regex(
      /^\+[1-9]\d{1,14}$/,
      "Use international format (e.g. +573011234567)",
    ),

  CTelefono2: nullableOptional(
    z
      .string()
      .regex(
        /^\+[1-9]\d{1,14}$/,
        "Use international format (e.g. +573011234567)",
      ),
  ),

  CCorreo1: z.string().min(1, "Email is required").email("Invalid email"),

  CCorreo2: nullableOptional(z.string().email("Invalid email")),

  CCupoAutorizado: z.coerce.number().int().min(0, "Must be 0 or greater"),
});

export type JoinClientFormData = z.infer<typeof joinClientFormSchema>;
