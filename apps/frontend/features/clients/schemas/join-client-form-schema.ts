import { z } from "zod";
import { nullableOptional } from "@/lib/utils";
import { nitCedulaField } from "./nit-cedula";

export const joinClientFormSchema = z.object({
  CNitCedula: nitCedulaField(40),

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
    .max(200, "Address must be 200 characters or less"),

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

  // Step 1 additions
  CPacaLicencia: z.string().max(30).optional().nullable(),
  CAnosEnNegocio: z.coerce.number().int().min(0).max(200).optional().nullable(),

  // Step 2 — Contacts
  CFacturaDireccion: z.string().max(200).optional().nullable(),
  CCuentasPagaNombre: z.string().max(50).optional().nullable(),
  CAgenteNombre: z.string().max(50).optional().nullable(),
  CAgenteTelefono: nullableOptional(
    z
      .string()
      .regex(
        /^\+[1-9]\d{1,14}$/,
        "Use international format (e.g. +573011234567)",
      ),
  ),
  CAgenteCorreo: nullableOptional(z.string().email("Invalid email")),

  // Step 3 — Business & Bank
  CVentasEstimadasMes: z.coerce.number().nonnegative().optional().nullable(),
  bankRef: z
    .object({
      CBRBancoNombre: z.string().max(100),
      CBRContactoNombre: z.string().max(100).optional().nullable(),
      CBRTelefono: z.string().optional().nullable(),
      CBRNumeroCuenta: z.string().max(50).optional().nullable(),
    })
    .optional()
    .nullable(),

  // Step 4 — Trade References
  tradeRefs: z
    .array(
      z.object({
        CTREmpresa: z.string().min(1, "Company name is required").max(100),
        CTRContacto: z.string().max(100).optional().nullable(),
        CTRTelefono: z.string().optional().nullable(),
        CTRCorreo: nullableOptional(z.string().email("Invalid email")),
      }),
    )
    .max(3)
    .optional()
    .nullable(),
});

export type JoinClientFormData = z.infer<typeof joinClientFormSchema>;
