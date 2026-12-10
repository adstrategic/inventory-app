import { z } from "zod";
import { emailRecipientsSchema } from "../../utils/resend-document.validator.js";
import { nullableOptional } from "../../utils/fns.js";
import {
  EstadoPurchaseOrder,
  TipoPurchaseOrder,
} from "../../generated/prisma/enums.js";

// ===== ESQUEMAS DE VALIDACIÓN (para middleware) =====

// Listado de purchase orders
export const listPurchaseOrdersSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  search: z.string().optional(),
  estado: z.nativeEnum(EstadoPurchaseOrder).optional(),
  // Excludes a single status instead of pinning one — lets a caller ask for
  // "anything but drafts" without having to enumerate the other statuses.
  estadoExcluido: z.nativeEnum(EstadoPurchaseOrder).optional(),
  tipo: z.nativeEnum(TipoPurchaseOrder).optional(),
  proveedorId: z.coerce.number().int().positive().optional(),
  fechaDesde: z.coerce.date().optional(),
  fechaHasta: z.coerce.date().optional(),
});

export const getPurchaseOrderByIdSchema = z.object({
  id: z.coerce.number().int().positive("The ID must be a positive number"),
});

export const getPurchaseOrderBySecuenciaSchema = z.object({
  secuencia: z.coerce
    .number()
    .int()
    .positive("The sequence must be a positive number"),
});

export const getPurchaseOrderItemByIdSchema = z.object({
  itemId: z.coerce
    .number()
    .int()
    .positive("The item ID must be a positive number"),
});

// ===== HEADER =====

const purchaseOrderHeaderBaseSchema = z.object({
  POGProveedorId: z.coerce
    .number({ required_error: "Supplier is required" })
    .int()
    .positive("Supplier must be a positive number"),

  POGTipo: z.nativeEnum(TipoPurchaseOrder, {
    required_error: "Purchase order type is required",
  }),

  // Required when POGTipo = SECONDARY: the related MAIN purchase order.
  POGParentPurchaseOrderId: nullableOptional(
    z.coerce.number().int().positive(),
  ),

  POGCorreo1: z
    .string({ required_error: "Email 1 is required" })
    .email("Email 1 must be a valid email"),
  POGCorreo2: nullableOptional(
    z.string().email("Email 2 must be a valid email"),
  ),
  POGTelefono1: nullableOptional(
    z.string().regex(/^\+?[1-9]\d{1,14}$/, "Please enter a valid phone number"),
  ),
  POGCiudadId: nullableOptional(z.coerce.number().int().positive()),
  POGContacto: z
    .string()
    .max(100, "Contact must be 100 characters or less")
    .nullish(),
  POGObservaciones: z
    .string()
    .max(255, "Notes must be 255 characters or less")
    .nullish(),
  POGFechaCreado: z.coerce.date({ required_error: "Created date is required" }),

  // Negotiated terms printed on the purchase order PDF — all free text.
  POGFechaEnvio: z
    .string()
    .max(150, "Ship date must be 150 characters or less")
    .nullish(),
  POGTerminosPago: z
    .string()
    .max(50, "Pay terms must be 50 characters or less")
    .nullish(),
  POGTerminoVenta: z
    .string()
    .max(50, "Sale term must be 50 characters or less")
    .nullish(),
  POGTerminosNegociacion: z
    .string()
    .max(50, "Negotiation terms must be 50 characters or less")
    .nullish(),
});

// A SECONDARY purchase order must reference a parent MAIN purchase order.
const requireParentForSecondary = (
  data: z.infer<typeof purchaseOrderHeaderBaseSchema>,
) => data.POGTipo !== "SECONDARY" || Boolean(data.POGParentPurchaseOrderId);

export const crearPurchaseOrderHeaderSchema =
  purchaseOrderHeaderBaseSchema.refine(requireParentForSecondary, {
    message: "A secondary purchase order requires a main purchase order",
    path: ["POGParentPurchaseOrderId"],
  });

export const actualizarPurchaseOrderSchema =
  purchaseOrderHeaderBaseSchema.partial();

// ===== ITEMS =====

// MAIN items require a catalog product + quantity; SECONDARY items only a description.
export const agregarPurchaseOrderItemSchema = z
  .object({
    POUInvcaruniId: nullableOptional(z.coerce.number().int().positive()),
    POUCatalogoGastosId: nullableOptional(z.coerce.number().int().positive()),
    POUDescripcion: z
      .string()
      .max(100, "Description must be 100 characters or less")
      .default(""),
    POUCantidad: nullableOptional(
      z
        .number()
        .positive("Quantity must be greater than 0")
        .max(999999, "Quantity cannot exceed 999999"),
    ),
    POUValorUnitario: nullableOptional(
      z
        .number()
        .nonnegative("Unit price cannot be negative")
        .max(9999999, "Unit price cannot exceed 9999999"),
    ),
  })
  .refine((data) => Boolean(data.POUInvcaruniId) || data.POUDescripcion.trim(), {
    message: "A product or a description is required",
    path: ["POUDescripcion"],
  });

export const actualizarPurchaseOrderItemSchema = z.object({
  POUInvcaruniId: nullableOptional(z.coerce.number().int().positive()),
  POUCatalogoGastosId: nullableOptional(z.coerce.number().int().positive()),
  POUDescripcion: z
    .string()
    .max(100, "Description must be 100 characters or less")
    .optional(),
  POUCantidad: nullableOptional(
    z
      .number()
      .positive("Quantity must be greater than 0")
      .max(999999, "Quantity cannot exceed 999999"),
  ),
  POUValorUnitario: nullableOptional(
    z
      .number()
      .nonnegative("Unit price cannot be negative")
      .max(9999999, "Unit price cannot exceed 9999999"),
  ),
});

// Issue (DRAFT -> ISSUED). No body needed beyond optional header overrides.
// sendEmail=false issues the order without emailing the supplier (defaults to true).
export const issuePurchaseOrderSchema = z
  .object({
    emails: emailRecipientsSchema.optional(),
    sendEmail: z.boolean().optional(),
  })
  .passthrough();

// Re-issue: optional recipients override (defaults to the order's supplier emails).
export const reissuePurchaseOrderSchema = z.object({
  emails: emailRecipientsSchema.optional(),
  sendEmail: z.boolean().optional(),
});

export const MAX_VOID_MESSAGE_LENGTH = 5000;

// Void (ISSUED -> VOIDED). Recipients and message only matter when emailing.
export const voidPurchaseOrderSchema = z
  .object({
    sendEmail: z.boolean(),
    emails: emailRecipientsSchema.optional(),
    message: z
      .string()
      .trim()
      .max(
        MAX_VOID_MESSAGE_LENGTH,
        `Message must be ${MAX_VOID_MESSAGE_LENGTH} characters or less`,
      )
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.sendEmail) return;
    if (!data.emails?.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "At least one recipient is required",
        path: ["emails"],
      });
    }
    if (!data.message) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Email message is required",
        path: ["message"],
      });
    }
  });

// ===== TIPOS =====

export type VoidPurchaseOrderDto = z.infer<typeof voidPurchaseOrderSchema>;
export type ListPurchaseOrdersQuery = z.infer<typeof listPurchaseOrdersSchema>;
export type CrearPurchaseOrderHeaderDto = z.infer<
  typeof crearPurchaseOrderHeaderSchema
>;
export type ActualizarPurchaseOrderDto = z.infer<
  typeof actualizarPurchaseOrderSchema
>;
export type AgregarPurchaseOrderItemDto = z.infer<
  typeof agregarPurchaseOrderItemSchema
>;
export type ActualizarPurchaseOrderItemDto = z.infer<
  typeof actualizarPurchaseOrderItemSchema
>;
