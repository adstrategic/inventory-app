import { z } from "zod";
import { nullableOptional } from "../../utils/fns.js";
import { nitCedulaSchema } from "../../utils/nit-cedula.js";

// ===== ESQUEMAS DE VALIDACIÓN =====

// Esquema para listado de clientes
export const listClientesSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  search: z.string().optional(),
  sortBy: z
    .enum([
      "CFechaIngreso",
      "CRazonSocial",
      "CNombreCliente",
      "CNitCedula",
      "city",
      "CTelefono1",
      "CCorreo1",
    ])
    .optional()
    .default("CFechaIngreso"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
});

// Esquema para obtener cliente por secuencia
export const getClienteBySecuenciaSchema = z.object({
  secuencia: z.coerce
    .number()
    .int()
    .positive("The sequence must be a positive number"),
});

// Esquema para obtener cliente por ID
export const getClienteByIdSchema = z.object({
  id: z.coerce.number().int().positive("The ID must be a positive number"),
});

// Esquema para la creación de cliente
export const crearClienteSchema = z.object({
  CCiudadId: z.coerce
    .number({ required_error: "City ID is required" })
    .int()
    .positive("City ID must be a positive number"),

  CVendedorVId: nullableOptional(
    z.coerce.number().int().positive("Vendor ID must be a positive number"),
  ),

  CNitCedula: nitCedulaSchema(40),

  CRazonSocial: z
    .string({ required_error: "Business name is required" })
    .min(1, "Business name cannot be empty")
    .max(30, "Business name cannot exceed 30 characters"),

  CNombreCliente: z
    .string({ required_error: "Customer name is required" })
    .min(1, "Customer name cannot be empty"),

  CDireccion: z
    .string({ required_error: "Address is required" })
    .min(1, "Address cannot be empty")
    .max(200, "Address cannot exceed 200 characters"),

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
    .string({ required_error: "Email 1 is required" })
    .email("Email 1 must be a valid email"),

  CCorreo2: nullableOptional(z.string().email("Email 2 must be a valid email")),

  CDiasParaVencerFactura: z.coerce
    .number()
    .int()
    .min(0, "Days to expire must be 0 or greater")
    .max(99, "Days to expire cannot exceed 99")
    .default(30),

  CRecordatorioPostVencido: z.coerce
    .number()
    .int()
    .min(0, "Reminder days must be 0 or greater")
    .max(99, "Reminder days cannot exceed 99")
    .default(0),

  CCupoAutorizado: z.coerce.number().int().nonnegative().default(0),

  CAbonos: z.coerce.number().int().nonnegative().default(0),

  // Extended registration fields (from Customer Registration PDF)
  CFacturaDireccion: z.string().max(200).optional().nullable(),
  CCuentasPagaNombre: z.string().max(50).optional().nullable(),
  CAgenteNombre: z.string().max(50).optional().nullable(),
  CAgenteTelefono: nullableOptional(
    z.string().regex(/^\+[1-9]\d{1,14}$/, "Invalid international phone format"),
  ),
  CAgenteCorreo: nullableOptional(z.string().email("Invalid email")),
  CPacaLicencia: z.string().max(30).optional().nullable(),
  CAnosEnNegocio: z.coerce.number().int().min(0).max(200).optional().nullable(),
  CVentasEstimadasMes: z.coerce.number().nonnegative().optional().nullable(),

  CFechaIngreso: z.coerce.date({
    required_error: "Registration date is required",
  }),
});

// Esquema para la actualización (campos opcionales)
export const actualizarClienteSchema = crearClienteSchema.partial();

// Tipos para usar en el resto de la aplicación
export type CrearClienteDto = z.infer<typeof crearClienteSchema>;
export type ActualizarClienteDto = z.infer<typeof actualizarClienteSchema>;
export type ListClientesQuery = z.infer<typeof listClientesSchema>;
