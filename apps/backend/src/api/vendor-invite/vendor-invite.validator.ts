import { z } from "zod";

export const inviteTokenParamSchema = z.object({
  token: z.string().min(32, "Invalid token").max(256, "Invalid token"),
});

/** Fields submitted by the prospect; merged with invite defaults server-side. */
export const publicRegistrarVendorBodySchema = z.object({
  VNombre: z
    .string({ required_error: "First name is required" })
    .min(1, "First name cannot be empty")
    .max(200, "First name cannot exceed 50 characters"),

  VCorreo: z
    .string({ required_error: "Email is required" })
    .email("Email must be a valid email"),

  VTelefono: z
    .string({ required_error: "Phone is required" })
    .min(1, "Phone cannot be empty")
    .regex(
      /^\+[1-9]\d{1,14}$/,
      "Phone must have a valid international format (e.g. +573011234567)",
    ),

  VNitCedula: z
    .string({ required_error: "NIT/Cedula is required" })
    .min(1, "NIT/Cedula cannot be empty")
    .max(20, "NIT/Cedula cannot exceed 20 characters"),
});

export type PublicRegistrarVendorBody = z.infer<
  typeof publicRegistrarVendorBodySchema
>;

export const crearVendorInviteSchema = z.object({
  invitedEmail: z.string().email("Recipient email is required"),
  expiresInDays: z.coerce.number().int().min(1).max(90).optional().default(14),
});

export type CrearVendorInviteDto = z.infer<typeof crearVendorInviteSchema>;
