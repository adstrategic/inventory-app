import { z } from "zod";
import { nullableOptional } from "../../utils/fns.js";

export const inviteTokenParamSchema = z.object({
  token: z.string().min(32, "Invalid token").max(256, "Invalid token"),
});

/** Fields submitted by the prospect; merged with invite defaults server-side. */
export const publicRegistrarSupplierBodySchema = z.object({
  // Basado en tu esquema original
  MPDescripcion: z.string().min(1, "The description is required").max(40),
  MPResponsable: z.string().min(1, "The responsible is required").max(30),
  MPDireccion: z.string().min(1, "The address is required").max(200),
  MPCiudadId: z
    .number({
      required_error: "You need to assign a city",
      invalid_type_error: "You need to assign a city",
    })
    .int()
    .positive("The selected city isn't valid"),
  MPTelefono1: z
    .string()
    .min(1, "The phone is required")
    .regex(
      /^\+[1-9]\d{1,14}$/,
      "The phone must have a valid international format (e.g. +573011234567)",
    ),
  MPTelefono2: nullableOptional(
    z
      .string()
      .regex(
        /^\+[1-9]\d{1,14}$/,
        "The phone must have a valid international format (e.g. +573011234567)",
      ),
  ),
  MPCorreo1: z.string().email("The email format is invalid"),
  MPCorreo2: nullableOptional(z.string().email("The email format is invalid")),
  MPNro: z.string().regex(/^\d+$/, "Must be a number").min(6).max(13),
  MPRetencion: z.string().max(2).optional().default(""),

  // Extended registration fields (from New Vendor Form & Supplier Agreement PDFs)
  MPDunsNumber: z.string().max(20).optional().nullable(),
  MPFax: z.string().optional().nullable(),
  MPCodigoPostal: z.string().max(10).optional().nullable(),
  MPNotas: z.string().optional().nullable(),
});

export type PublicRegistrarSupplierBody = z.infer<
  typeof publicRegistrarSupplierBodySchema
>;

export const crearSupplierInviteSchema = z.object({
  invitedEmail: z.string().email("Recipient email is required"),
  expiresInDays: z.coerce.number().int().min(1).max(90).optional().default(14),
});

export type CrearSupplierInviteDto = z.infer<typeof crearSupplierInviteSchema>;
