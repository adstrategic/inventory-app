import { Cliente } from "../types/server-types";
import { nullableOptional, parsearFechaSinZonaHoraria } from "@/lib/utils";
import { z } from "zod";

// Client form validation schema
export const clientFormSchema = z.object({
  // Required fields
  CNitCedula: z
    .string()
    .min(1, "NIT/ID is required")
    .max(20, "NIT/ID must be 20 characters or less")
    .regex(/^[0-9-]+$/, "NIT/ID must contain only numbers and hyphens"),

  CRazonSocial: z
    .string()
    .min(1, "Business name is required")
    .max(100, "Business name must be 100 characters or less"),

  CNombreCliente: z
    .string()
    .min(1, "Client name is required")
    .max(100, "Client name must be 100 characters or less"),

  CDireccion: z
    .string()
    .min(1, "Address is required")
    .max(200, "Address must be 200 characters or less"),

  CTelefono1: z
    .string()
    .min(1, "Phone is required")
    .regex(/^\+?[1-9]\d{1,14}$/, "Please enter a valid phone number"),

  CCorreo1: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address")
    .max(100, "Email must be 100 characters or less"),

  CCiudadId: z
    .number({
      required_error: "City is required",
    })
    .min(1, "Please select a valid city"),

  // Optional fields
  CTelefono2: nullableOptional(
    z.string().regex(/^\+?[1-9]\d{1,14}$/, "Please enter a valid phone number")
  ),

  CCorreo2: nullableOptional(
    z
      .string()
      .email("Please enter a valid email address")
      .max(100, "Email must be 100 characters or less")
  ),

  CVendedorVId: z.coerce
    .number()
    .int()
    .positive("Please select a valid vendor"),
  // Business terms
  CDiasParaVencerFactura: z.coerce
    .number()
    .int("Days must be a whole number")
    .min(0, "Days must be 0 or greater")
    .max(365, "Days cannot exceed 365")
    .default(30),

  CRecordatorioPostVencido: z.coerce
    .number()
    .int("Reminder days must be a whole number")
    .min(0, "Reminder days must be 0 or greater")
    .max(365, "Reminder days cannot exceed 365")
    .default(5),

  CCupoAutorizado: z.coerce
    .number()
    .min(0, "Credit limit must be 0 or greater")
    .default(0),

  CAbonos: z.coerce.number().min(0, "Payments must be 0 or greater").default(0),

  CFechaIngreso: z.date({
    required_error: "Registration date is required",
  }),
});

// Infer the type from the schema
export type ClientFormData = z.infer<typeof clientFormSchema>;
export type ActualizarClienteData = Partial<z.infer<typeof clientFormSchema>>;

// Transform API data to form format (for editing)
export function transformFromApiFormat(apiData: Cliente): ClientFormData {
  return {
    CNitCedula: apiData.CNitCedula,
    CRazonSocial: apiData.CRazonSocial,
    CNombreCliente: apiData.CNombreCliente,
    CDireccion: apiData.CDireccion,
    CTelefono1: apiData.CTelefono1,
    CTelefono2: apiData.CTelefono2 ?? null, // Ensure null (not undefined)
    CCorreo1: apiData.CCorreo1,
    CCorreo2: apiData.CCorreo2 ?? null, // Ensure null (not undefined)
    CCiudadId: apiData.CCiudadId,
    CVendedorVId: apiData.CVendedorVId,
    CDiasParaVencerFactura: Number(apiData.CDiasParaVencerFactura),
    CRecordatorioPostVencido: Number(apiData.CRecordatorioPostVencido),
    CCupoAutorizado: Number(apiData.CCupoAutorizado),
    CAbonos: Number(apiData.CAbonos),
    CFechaIngreso: parsearFechaSinZonaHoraria(apiData.CFechaIngreso),
  };
}
