import { nullableOptional } from "@/lib/utils";
import { z } from "zod";

// Factura item schema (matches server request DTO)
// For manual invoices: quantity is always 1, only group 999 items allowed
export const facturaItemSchema = z.object({
  FUInvcaruniId: z.coerce
    .number({
      required_error: "Product is required",
    })
    .int()
    .positive("Product is required"),
  // Note: FUCantidad is always 1 for manual invoices, not sent in request
  FUVrUnitario: z.coerce
    .number({
      required_error: "Unit price is required",
    })
    .positive("Unit price must be greater than 0")
    .max(9999999.99, "Unit price cannot exceed 9999999.99"),
  // TODO: Add validation to ensure product belongs to group 999
});

// Base factura schema (matches server request DTO)
const facturaBaseSchema = z.object({
  // Vendor data
  FGVendedorId: z.coerce
    .number({ required_error: "Vendor ID is required" })
    .int()
    .positive("Vendor ID must be a positive number"),
  // Customer data
  FGClienteId: z.coerce
    .number({ required_error: "Customer ID is required" })
    .int()
    .positive("Customer ID must be a positive number"),
  FGPurchaseOrder: nullableOptional(
    z.string().max(50, "Purchase order must be 50 characters or less"),
  ),

  // Payment type (matches Prisma TipoPago and PaymentForm)
  FGPago: z.enum([
    "CONTADO",
    "CANJE",
    "CREDITO",
    "WALLET",
    "CREDIT_CARD",
    "TRANSFER",
    "CHECK",
  ]),

  // Payment conditions (required if FGPago = CREDITO)
  FGCondicion1: z
    .string()
    .max(40, "Condition must be 40 characters or less")
    .optional(),
  FGCondicion2: z
    .string()
    .max(40, "Condition must be 40 characters or less")
    .optional(),
  FGCondicion3: z
    .string()
    .max(40, "Condition must be 40 characters or less")
    .optional(),

  // Other header fields
  FGTelefono1: z
    .string()
    .min(1, "Phone is required")
    .regex(/^\+?[1-9]\d{1,14}$/, "Please enter a valid phone number"),
  FGTelefono2: nullableOptional(
    z.string().regex(/^\+?[1-9]\d{1,14}$/, "Please enter a valid phone number"),
  ),
  FGCorreo1: z
    .string({ required_error: "Email 1 is required" })
    .email("Email 1 must be a valid email"),

  FGCorreo2: nullableOptional(
    z.string().email("Email 2 must be a valid email"),
  ),
  FGDireccionEntrega: z
    .string()
    .max(200, "Delivery address must be 200 characters or less")
    .default(""),
  FGCiudadId: z
    .number({
      required_error: "Delivery city is required",
    })
    .int()
    .positive("Please select a delivery city"),
  FGFechaCreado: z.date({ required_error: "Issue date is required" }),
  FGFechaVencimiento: z.date({ required_error: "Due date is required" }),
  // Server expects 'facturau' array in request
  facturau: z
    .array(facturaItemSchema)
    .min(1, "At least one item is required")
    .max(999, "Cannot exceed 999 items"),
});

// Schema for creating factura (DRAFT) - with refinements
export const createFacturaSchema = facturaBaseSchema.refine(
  (data) => {
    // If credit (FGPago = CREDITO), must have at least one condition
    if (data.FGPago === "CREDITO") {
      return data.FGCondicion1 || data.FGCondicion2 || data.FGCondicion3;
    }
    return true;
  },
  {
    message: "At least one payment condition is required for credit facturas",
    path: ["FGCondicion1"],
  },
);

// Schema for updating factura (DRAFT only)
export const updateFacturaSchema = facturaBaseSchema.partial().extend({
  facturau: z
    .array(facturaItemSchema)
    .min(1, "At least one item is required")
    .max(999, "Cannot exceed 999 items")
    .optional(),
});

// Schema for creating factura header only (without items)
export const createFacturaHeaderSchema = facturaBaseSchema.omit({
  facturau: true,
});

export const updateFacturaItemSchema = facturaItemSchema.omit({
  FUInvcaruniId: true,
});

// Schema for form submission (header only, items are managed separately in real-time)
// This schema is used when the user clicks "Save Factura" button
// Items are validated individually when added/updated via the items API
const facturaHeaderOnlySchema = facturaBaseSchema.omit({
  facturau: true,
});

export const submitFacturaSchema = facturaHeaderOnlySchema.refine(
  (data) => {
    // If credit (FGPago = CREDITO), must have at least one condition
    if (data.FGPago === "CREDITO") {
      return data.FGCondicion1 || data.FGCondicion2 || data.FGCondicion3;
    }
    return true;
  },
  {
    message: "At least one payment condition is required for credit facturas",
    path: ["FGCondicion1"],
  },
);

// Generate all TypeScript types from Zod schemas (single source of truth)
export type FacturaItem = z.infer<typeof facturaItemSchema>;
export type CreateFacturaData = z.infer<typeof createFacturaSchema>;
export type UpdateFacturaData = z.infer<typeof updateFacturaSchema>;
export type CreateFacturaHeaderData = z.infer<typeof createFacturaHeaderSchema>;
export type SubmitFacturaData = z.infer<typeof submitFacturaSchema>;
