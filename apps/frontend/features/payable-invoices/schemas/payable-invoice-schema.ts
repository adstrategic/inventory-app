import { z } from "zod";

/**
 * One priced line of a covered package list. `vrUnitario` is nullable while
 * the user is still typing; the positive check is what blocks submit.
 */
export const payableInvoiceLineSchema = z.object({
  PLUId: z.number().int().positive(),
  /** Display-only, so the pricing table can render without the server payload. */
  descripcion: z.string(),
  cantidad: z.number(),
  /**
   * Unit cost the goods were received at. The invoice defaults to it; a
   * different value is what triggers an average-cost recalculation.
   */
  receptionPrice: z.number(),
  vrUnitario: z
    .number({
      required_error: "Unit price is required",
      invalid_type_error: "Unit price is required",
    })
    .positive("Unit price must be greater than 0")
    .max(999999999.99, "Unit price is too high"),
});

/** A package list is the atomic invoicing unit — every item must be priced. */
export const payableInvoicePackageListSchema = z.object({
  PLGId: z.number().int().positive(),
  PLGNro: z.string(),
  POGNro: z.number(),
  PLGFechaRecepcion: z.string(),
  /** Period the reception's kardex entries live in; null when unresolved. */
  entryPeriod: z
    .object({ mes: z.number(), ano: z.number() })
    .nullable()
    .default(null),
  lineas: z.array(payableInvoiceLineSchema).min(1),
});

export const registerPayableInvoiceSchema = z
  .object({
    // The supplier's own invoice number identifies the document — mandatory.
    PIGNroFactura: z
      .string({ required_error: "Supplier invoice number is required" })
      .trim()
      .min(1, "Supplier invoice number is required")
      .max(50, "Invoice number must be 50 characters or less"),
    PIGFechaCreado: z.date({ required_error: "Invoice date is required" }),
    PIGFechaVencimiento: z.date().nullable().optional(),
    packageLists: z
      .array(payableInvoicePackageListSchema)
      .min(1, "Select at least one package list to invoice"),
  })
  .superRefine((data, ctx) => {
    if (
      data.PIGFechaVencimiento &&
      data.PIGFechaVencimiento < data.PIGFechaCreado
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Due date cannot be before the invoice date",
        path: ["PIGFechaVencimiento"],
      });
    }
  });

export type PayableInvoiceLineFormData = z.infer<
  typeof payableInvoiceLineSchema
>;
export type PayableInvoicePackageListFormData = z.infer<
  typeof payableInvoicePackageListSchema
>;
export type RegisterPayableInvoiceFormData = z.infer<
  typeof registerPayableInvoiceSchema
>;
