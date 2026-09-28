import { z } from "zod";
import { nullableOptional } from "../../utils/fns.js";
import { EstadoPayableInvoice, TipoPago } from "../../generated/prisma/enums.js";

export const listPayableInvoicesSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  search: z.string().optional(),
  estado: z.nativeEnum(EstadoPayableInvoice).optional(),
  proveedorId: z.coerce.number().int().positive().optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  sortBy: z
    .enum([
      "PIGFechaCreado",
      "PIGNro",
      "PIGNroFactura",
      "supplier",
      "PIGValorTotalAjustado",
      "PIGSaldo",
      "PIGFechaVencimiento",
      "PIGEstado",
    ])
    .optional()
    .default("PIGFechaCreado"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
});

export const getPayableInvoiceBySecuenciaSchema = z.object({
  secuencia: z.coerce
    .number()
    .int()
    .positive("The sequence must be a positive number"),
});

export const listEligiblePurchaseOrdersSchema = z.object({
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});

// The supplier's own invoice number identifies the document being registered,
// so it is mandatory on both registration paths.
const supplierInvoiceNumberSchema = z
  .string({ required_error: "Supplier invoice number is required" })
  .trim()
  .min(1, "Supplier invoice number is required")
  .max(50, "Invoice number must be 50 characters or less");

// One invoice line for a SECONDARY purchase order: a service amount. MAIN
// purchase orders are invoiced from their package lists (see the
// package-lists based schema below), never through this shape.
const payableInvoiceLineSchema = z.object({
  POUId: nullableOptional(z.coerce.number().int().positive()),
  descripcion: z
    .string()
    .max(100, "Description must be 100 characters or less")
    .default(""),
  vrUnitario: z
    .number({ required_error: "Amount is required" })
    .positive("Amount must be greater than 0")
    .max(999999999.99, "Amount is too high"),
});

export const registrarPayableInvoiceSchema = z.object({
  PIGNroFactura: supplierInvoiceNumberSchema,
  PIGFechaCreado: z.coerce.date({ required_error: "Invoice date is required" }),
  PIGFechaVencimiento: z.coerce.date().nullish(),
  lineas: z
    .array(payableInvoiceLineSchema)
    .min(1, "At least one line is required"),
});

// Registration from package lists (MAIN purchase orders): the invoice covers
// 1..N package lists — possibly from different purchase orders of the same
// supplier — and prices EVERY item of each covered package list.
const packageListPricingSchema = z.object({
  PLGId: z.coerce.number().int().positive(),
  lineas: z
    .array(
      z.object({
        PLUId: z.coerce.number().int().positive(),
        vrUnitario: z
          .number({ required_error: "Unit price is required" })
          .positive("Unit price must be greater than 0")
          .max(999999999.99, "Unit price is too high"),
      }),
    )
    .min(1, "At least one line is required"),
});

export const registrarPayableInvoiceFromPackageListsSchema = z.object({
  PIGNroFactura: supplierInvoiceNumberSchema,
  PIGFechaCreado: z.coerce.date({ required_error: "Invoice date is required" }),
  PIGFechaVencimiento: z.coerce.date().nullish(),
  packageLists: z
    .array(packageListPricingSchema)
    .min(1, "Select at least one package list"),
});

// ===== MOVEMENTS (CXP): payments, credit notes, debit notes =====
// Mirrors the accounts-receivable (MovCXC) schemas. Credit notes here are
// financial balance adjustments only — no inventory return path.

const walletPaymentDetailsSchema = z.object({
  WPBancoId: z.coerce.number().int().positive("Bank is required"),
  WPNombreWallet: z.string().min(1, "Wallet name is required").max(100),
  WPTelefonoOClave: z.string().min(1, "Phone or key is required").max(50),
});

const creditCardPaymentDetailsSchema = z.object({
  CCPBancoId: z.coerce.number().int().positive("Bank is required"),
  CCPMarca: z.enum(["VISA", "MASTERCARD", "AMEX", "DISCOVER", "OTHER"], {
    required_error: "Card brand is required",
  }),
  CCPUltimos4Digitos: z
    .string()
    .length(4, "Must be exactly 4 digits")
    .regex(/^\d{4}$/, "Must contain only digits"),
});

const transferPaymentDetailsSchema = z.object({
  TPBancoId: z.coerce.number().int().positive("Bank is required"),
  TPTipoCuenta: z.enum(["CHECKING", "SAVINGS", "OTHER"], {
    required_error: "Account type is required",
  }),
  TPNumeroCuenta: z.string().min(1, "Account number is required").max(50),
});

const checkPaymentDetailsSchema = z.object({
  CHPBancoId: z.coerce.number().int().positive("Bank is required"),
  CHPNumeroCheque: z.string().min(1, "Check number is required").max(50),
  CHPFechaCheque: z.coerce.date({ required_error: "Check date is required" }),
});

export const registrarPagoPayableSchema = z
  .object({
    MCPValor: z.coerce
      .number({ required_error: "Payment amount is required" })
      .positive("Payment amount must be greater than 0")
      .max(9999999.99, "Payment amount is too high"),
    MCPTipoPago: z.nativeEnum(TipoPago, {
      required_error: "Payment type is required",
    }),
    MCPNroDocumento: z
      .string({ required_error: "Document number is required" })
      .trim()
      .min(1, "Document number is required")
      .max(40, "Document number cannot exceed 40 characters"),
    MCPDescripcion: z
      .string()
      .min(1, "Description is required")
      .max(255, "Description cannot exceed 255 characters"),
    MCPFecha: z.coerce.date({ required_error: "Payment date is required" }),
    walletDetails: walletPaymentDetailsSchema.optional(),
    creditCardDetails: creditCardPaymentDetailsSchema.optional(),
    transferDetails: transferPaymentDetailsSchema.optional(),
    checkDetails: checkPaymentDetailsSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.MCPTipoPago === "WALLET" && !data.walletDetails) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Wallet payment details are required",
        path: ["walletDetails"],
      });
    }
    if (data.MCPTipoPago === "CREDIT_CARD" && !data.creditCardDetails) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Credit card details are required",
        path: ["creditCardDetails"],
      });
    }
    if (data.MCPTipoPago === "TRANSFER" && !data.transferDetails) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Transfer details are required",
        path: ["transferDetails"],
      });
    }
    if (data.MCPTipoPago === "CHECK" && !data.checkDetails) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Check details are required",
        path: ["checkDetails"],
      });
    }
  });

const notaMovimientoSchema = z.object({
  MCPValor: z.coerce
    .number({ required_error: "Amount is required" })
    .positive("Amount must be greater than 0")
    .max(9999999.99, "Amount is too high"),
  MCPNroDocumento: z
    .string({ required_error: "Document number is required" })
    .trim()
    .min(1, "Document number is required")
    .max(40, "Document number cannot exceed 40 characters"),
  MCPDescripcion: z
    .string()
    .min(1, "Description is required")
    .max(255, "Description cannot exceed 255 characters"),
  MCPFecha: z.coerce.date({ required_error: "Date is required" }),
});

export const registrarNotaCreditoPayableSchema = notaMovimientoSchema;
export const registrarNotaDebitoPayableSchema = notaMovimientoSchema;

export type RegistrarPagoPayableDto = z.infer<typeof registrarPagoPayableSchema>;
export type RegistrarNotaCreditoPayableDto = z.infer<
  typeof registrarNotaCreditoPayableSchema
>;
export type RegistrarNotaDebitoPayableDto = z.infer<
  typeof registrarNotaDebitoPayableSchema
>;

export type ListPayableInvoicesQuery = z.infer<
  typeof listPayableInvoicesSchema
>;
export type ListEligiblePurchaseOrdersQuery = z.infer<
  typeof listEligiblePurchaseOrdersSchema
>;
export type RegistrarPayableInvoiceDto = z.infer<
  typeof registrarPayableInvoiceSchema
>;
export type PayableInvoiceLineDto = z.infer<typeof payableInvoiceLineSchema>;
export type RegistrarPayableInvoiceFromPackageListsDto = z.infer<
  typeof registrarPayableInvoiceFromPackageListsSchema
>;
