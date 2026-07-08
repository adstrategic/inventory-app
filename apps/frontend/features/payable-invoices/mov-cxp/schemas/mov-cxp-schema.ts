import { z } from "zod";

// Payment detail schemas (bank fields are bank IDs from the Bank table).
const walletPaymentDetailsSchema = z.object({
  WPBancoId: z
    .number({ required_error: "Bank is required" })
    .int()
    .positive("Bank is required"),
  WPNombreWallet: z.string().min(1, "Wallet name is required").max(100),
  WPTelefonoOClave: z.string().min(1, "Phone or key is required").max(50),
});

const creditCardPaymentDetailsSchema = z.object({
  CCPBancoId: z
    .number({ required_error: "Bank is required" })
    .int()
    .positive("Bank is required"),
  CCPMarca: z.enum(["VISA", "MASTERCARD", "AMEX", "DISCOVER", "OTHER"], {
    required_error: "Card brand is required",
  }),
  CCPUltimos4Digitos: z
    .string()
    .length(4, "Must be exactly 4 digits")
    .regex(/^\d{4}$/, "Must contain only digits"),
});

const transferPaymentDetailsSchema = z.object({
  TPBancoId: z
    .number({ required_error: "Bank is required" })
    .int()
    .positive("Bank is required"),
  TPTipoCuenta: z.enum(["CHECKING", "SAVINGS", "OTHER"], {
    required_error: "Account type is required",
  }),
  TPNumeroCuenta: z.string().min(1, "Account number is required").max(50),
});

const checkPaymentDetailsSchema = z.object({
  CHPBancoId: z
    .number({ required_error: "Bank is required" })
    .int()
    .positive("Bank is required"),
  CHPNumeroCheque: z.string().min(1, "Check number is required").max(50),
  CHPFechaCheque: z.date({ required_error: "Check date is required" }),
});

export const payablePaymentFormSchema = z
  .object({
    MCPValor: z
      .number({ required_error: "Payment amount is required" })
      .positive("Payment amount must be greater than 0")
      .refine((val) => val > 0 && val <= 9999999.99, {
        message: "Payment amount must be greater than 0",
      }),
    MCPTipoPago: z.enum(
      [
        "CONTADO",
        "CANJE",
        "CREDITO",
        "WALLET",
        "CREDIT_CARD",
        "TRANSFER",
        "CHECK",
      ],
      { required_error: "Payment type is required" },
    ),
    MCPNroDocumento: z
      .string({ required_error: "Document number is required" })
      .trim()
      .min(1, "Document number is required")
      .max(40, "Document number cannot exceed 40 characters"),
    MCPDescripcion: z
      .string({ required_error: "Description is required" })
      .min(1, "Description is required")
      .max(255, "Description cannot exceed 255 characters"),
    MCPFecha: z.date({ required_error: "Date of registration is required" }),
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

const notaFormSchema = z.object({
  MCPValor: z
    .number({ required_error: "Amount is required" })
    .positive("Amount must be greater than 0")
    .refine((val) => val > 0 && val <= 9999999.99, {
      message: "Amount must be greater than 0",
    }),
  MCPNroDocumento: z
    .string({ required_error: "Document number is required" })
    .trim()
    .min(1, "Document number is required")
    .max(40, "Document number cannot exceed 40 characters"),
  MCPDescripcion: z
    .string({ required_error: "Description is required" })
    .min(1, "Description is required")
    .max(255, "Description cannot exceed 255 characters"),
  MCPFecha: z.date({ required_error: "Date of registration is required" }),
});

export const payableDebitNoteFormSchema = notaFormSchema;
export const payableCreditNoteFormSchema = notaFormSchema;

export type PayablePaymentFormData = z.infer<typeof payablePaymentFormSchema>;
export type PayableDebitNoteFormData = z.infer<
  typeof payableDebitNoteFormSchema
>;
export type PayableCreditNoteFormData = z.infer<
  typeof payableCreditNoteFormSchema
>;
