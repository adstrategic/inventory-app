import { z } from "zod";
import { nullableOptional } from "../../utils/fns.js";
import { nitCedulaSchema } from "../../utils/nit-cedula.js";

export const inviteTokenParamSchema = z.object({
  token: z
    .string()
    .min(32, "Invalid token")
    .max(256, "Invalid token"),
});

export const publicCiudadesQuerySchema = z.object({
  q: z.string().min(2, "Query too short"),
});

/** Fields submitted by the prospect; merged with invite defaults server-side. */
export const publicRegistrarClienteBodySchema = z.object({
  CNitCedula: nitCedulaSchema(40),

  CRazonSocial: z
    .string()
    .min(1, "Business name is required")
    .max(30, "Business name cannot exceed 30 characters"),

  CNombreCliente: z
    .string()
    .min(1, "Customer name is required")
    .max(200, "Customer name is too long"),

  CDireccion: z
    .string()
    .min(1, "Address is required")
    .max(30, "Address cannot exceed 30 characters"),

  CCiudadId: z.coerce
    .number({ required_error: "City ID is required" })
    .int()
    .positive("City ID must be a positive number"),

  CTelefono1: z
    .string()
    .min(1, "The phone is required")
    .regex(
      /^\+[1-9]\d{1,14}$/,
      "The phone must have a valid international format (e.g. +573011234567)",
    ),

  CTelefono2: nullableOptional(
    z
      .string()
      .regex(
        /^\+[1-9]\d{1,14}$/,
        "The phone must have a valid international format (e.g. +573011234567)",
      ),
  ),

  CCorreo1: z
    .string({ required_error: "Email is required" })
    .email("Email must be valid"),

  CCorreo2: nullableOptional(z.string().email("Email must be valid")),

  CCupoAutorizado: z.coerce.number().int().nonnegative().default(0),
});

export type PublicRegistrarClienteBody = z.infer<
  typeof publicRegistrarClienteBodySchema
>;

export const crearClienteInviteSchema = z.object({
  invitedEmail: z.string().email("Recipient email is required"),
  expiresInDays: z.coerce.number().int().min(1).max(90).optional().default(14),
  defaultCVendedorVId: z.coerce
    .number({ required_error: "Vendor is required" })
    .int()
    .positive("Vendor ID must be a positive number"),
  defaultCDiasParaVencerFactura: z.coerce
    .number()
    .int()
    .min(0)
    .max(99)
    .optional()
    .default(30),
  defaultCRecordatorioPostVencido: z.coerce
    .number()
    .int()
    .min(0)
    .max(99)
    .optional()
    .default(0),
  defaultCCupoAutorizado: z.coerce.number().int().nonnegative().optional().default(0),
  defaultCAbonos: z.coerce.number().int().nonnegative().optional().default(0),
});

export type CrearClienteInviteDto = z.infer<typeof crearClienteInviteSchema>;
