import { nullableOptional } from "@/lib/utils";
import { z } from "zod";

// Dispatch order item schema (matches server request DTO)
// DOUId is optional and used only as stable key for merging server data (not sent on create/update)
export const dispatchOrderItemSchema = z.object({
  DOUId: z.number().int().positive().optional(),
  DOUInvcaruniId: z.coerce
    .number({
      required_error: "Product is required",
    })
    .int()
    .positive("Product is required"),
  DOUCantidad: z
    .number({
      required_error: "Quantity is required",
    })
    .positive("Quantity must be greater than 0")
    .max(999999, "Quantity cannot exceed 999999"),
  DOUVrUnitario: z
    .number({
      required_error: "Unit price is required",
    })
    .positive("Unit price must be greater than 0")
    .max(9999999.99, "Unit price cannot exceed 9999999.99"),
  DOUDescuento: z
    .number()
    .min(0, "Discount cannot be negative")
    .max(100, "Discount cannot exceed 100%")
    .default(0),
  DOUTieneImpuesto: z.boolean(),
  // Pallets typed by the user. null = documents derive them from the quantity.
  DOUPallets: z
    .number()
    .min(0, "Pallets cannot be negative")
    .max(999999, "Pallets cannot exceed 999999")
    .nullable()
    .optional(),
  // Catalog product whose description is printed on client-facing documents instead of
  // the real product's. null = no substitution.
  DOUDispatchAsInvcaruniId: z.coerce
    .number()
    .int()
    .positive()
    .nullable()
    .optional(),
  // Optional fields for manual lot selection (composite key)
  DOULote: nullableOptional(z.string().trim().max(100)),
  DOUNroDocumento: nullableOptional(z.string().min(1)),
  // Optional field for reservation checkbox
  DOUReservar: z.boolean().optional().default(false),
});

// Base dispatch order schema (matches server request DTO)
const dispatchOrderBaseSchema = z.object({
  // Vendor data (nullable)
  DOGVendedorId: z.coerce
    .number({ required_error: "Vendor ID is required" })
    .int()
    .positive("Vendor ID must be a positive number"),
  // Customer data
  DOGClienteId: z.coerce
    .number({ required_error: "Customer ID is required" })
    .int()
    .positive("Customer ID must be a positive number"),
  DOGPurchaseOrder: nullableOptional(
    z.string().max(50, "Purchase order must be 50 characters or less"),
  ),
  // Payment conditions (optional on dispatch order)
  DOGCondicion1: z
    .string()
    .max(40, "Condition must be 40 characters or less")
    .optional(),
  DOGCondicion2: z
    .string()
    .max(40, "Condition must be 40 characters or less")
    .optional(),
  DOGCondicion3: z
    .string()
    .max(40, "Condition must be 40 characters or less")
    .optional(),

  // Other header fields
  DOGTipo: z.number().int().default(1),
  DOGZona: z.number().int().default(0),
  DOGTelefono1: z
    .string()
    .min(1, "Phone is required")
    .regex(/^\+?[1-9]\d{1,14}$/, "Please enter a valid phone number"),
  DOGTelefono2: nullableOptional(
    z.string().regex(/^\+?[1-9]\d{1,14}$/, "Please enter a valid phone number"),
  ),
  DOGCorreo1: z
    .string({ required_error: "Email 1 is required" })
    .email("Email 1 must be a valid email"),

  DOGCorreo2: nullableOptional(
    z.string().email("Email 2 must be a valid email"),
  ),
  DOGPickup: z
    .string()
    .max(200, "Pick-up address must be 200 characters or less")
    .nullish(),
  DOGDireccionEntrega: z
    .string()
    .max(200, "Delivery address must be 200 characters or less")
    .default(""),
  DOGCiudadId: z
    .number({
      required_error: "Delivery city is required",
    })
    .int()
    .positive("Please select a delivery city"),
  DOGFechaCreado: z.date({ required_error: "Issue date is required" }),
  // Server expects 'dispatchOrderU' array in request
  dispatchOrderU: z
    .array(dispatchOrderItemSchema)
    .min(1, "At least one item is required")
    .max(999, "Cannot exceed 999 dispatchOrderU"),
});

// Schema for creating dispatch order header only (without items)
export const dispatchOrderHeaderSchema = dispatchOrderBaseSchema.omit({
  dispatchOrderU: true,
});

export const createDispatchOrderHeaderSchema = dispatchOrderHeaderSchema;

// Schema for updating dispatch order header only (DRAFT only)
// Note: Items are updated separately via real-time API calls, not through form submit
export const updateDispatchOrderSchema = dispatchOrderHeaderSchema.partial();

/**
 * @deprecated Legacy schema - use createDispatchOrderHeaderSchema for header creation
 * and add items separately via the items API
 */
export const createDispatchOrderSchema = dispatchOrderBaseSchema;

// =============================================================================
// TYPE EXPORTS - Single source of truth from Zod schemas
// =============================================================================

/** Single dispatch order item (for item-level operations) */
export type DispatchOrderItem = z.infer<typeof dispatchOrderItemSchema>;

/** Data for creating dispatch order header only (Step 1 of creation flow) */
export type CreateDispatchOrderHeaderData = z.infer<
  typeof createDispatchOrderHeaderSchema
>;

/** Data for updating dispatch order header (items updated separately via real-time API) */
export type UpdateDispatchOrderData = z.infer<typeof updateDispatchOrderSchema>;

/**
 * Form data type for React Hook Form
 * Combines header fields + items array for useFieldArray
 * - Header fields are validated by createDispatchOrderHeaderSchema
 * - Items are NOT validated on form submit (they are validated individually when saved via API)
 */
export type DispatchOrderFormData = CreateDispatchOrderHeaderData & {
  dispatchOrderU: DispatchOrderItem[];
};

/**
 * @deprecated Legacy type - use CreateDispatchOrderHeaderData for header creation
 * and add items separately via the items API
 */
export type CreateDispatchOrderData = z.infer<typeof createDispatchOrderSchema>;
