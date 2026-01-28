import { z } from "zod";

// Payment detail schemas
const walletPaymentDetailsSchema = z.object({
  WPBanco: z.string().min(1, "Bank name is required").max(100),
  WPNombreWallet: z.string().min(1, "Wallet name is required").max(100),
  WPTelefonoOClave: z.string().min(1, "Phone or key is required").max(50),
});

const creditCardPaymentDetailsSchema = z.object({
  CCPBanco: z.string().min(1, "Bank name is required").max(100),
  CCPMarca: z.enum(["VISA", "MASTERCARD", "AMEX", "DISCOVER", "OTHER"], {
    required_error: "Card brand is required",
  }),
  CCPUltimos4Digitos: z
    .string()
    .length(4, "Must be exactly 4 digits")
    .regex(/^\d{4}$/, "Must contain only digits"),
});

const transferPaymentDetailsSchema = z.object({
  TPBanco: z.string().min(1, "Bank name is required").max(100),
  TPTipoCuenta: z.enum(["CHECKING", "SAVINGS", "OTHER"], {
    required_error: "Account type is required",
  }),
  TPNumeroCuenta: z.string().min(1, "Account number is required").max(50),
});

const checkPaymentDetailsSchema = z.object({
  CHPBanco: z.string().min(1, "Bank name is required").max(100),
  CHPNumeroCheque: z.string().min(1, "Check number is required").max(50),
  CHPFechaCheque: z.date({ required_error: "Check date is required" }),
});

// Enhanced payment form schema
export const paymentFormSchema = z
  .object({
    MCValor: z.coerce
      .number({
        required_error: "Payment amount is required",
      })
      .int("Amount must be a whole number")
      .positive("Payment amount must be greater than 0"),

    MCTipoPago: z.enum(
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

    MCNroDocumento: z
      .string({ required_error: "Document number is required" })
      .trim()
      .min(1, "Document number is required")
      .max(40, "Document number cannot exceed 40 characters"),

    MCDescripcion: z
      .string({
        required_error: "Description is required",
      })
      .min(1, "Description is required")
      .max(255, "Description cannot exceed 255 characters"),

    MCFecha: z.date({
      required_error: "Date of registration is required",
    }),

    // Optional payment details
    walletDetails: walletPaymentDetailsSchema.optional(),
    creditCardDetails: creditCardPaymentDetailsSchema.optional(),
    transferDetails: transferPaymentDetailsSchema.optional(),
    checkDetails: checkPaymentDetailsSchema.optional(),
  })
  .superRefine((data, ctx) => {
    // Conditional validation - add errors to both parent and individual fields
    if (data.MCTipoPago === "WALLET" && !data.walletDetails) {
      // Parent-level error for section display
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Wallet payment details are required",
        path: ["walletDetails"],
      });
      // Individual field errors for granular feedback
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Bank name is required",
        path: ["walletDetails", "WPBanco"],
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Wallet name is required",
        path: ["walletDetails", "WPNombreWallet"],
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Phone or key is required",
        path: ["walletDetails", "WPTelefonoOClave"],
      });
    }
    if (data.MCTipoPago === "CREDIT_CARD" && !data.creditCardDetails) {
      // Parent-level error for section display
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Credit card details are required",
        path: ["creditCardDetails"],
      });
      // Individual field errors
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Bank name is required",
        path: ["creditCardDetails", "CCPBanco"],
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Card brand is required",
        path: ["creditCardDetails", "CCPMarca"],
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Last 4 digits are required",
        path: ["creditCardDetails", "CCPUltimos4Digitos"],
      });
    }
    if (data.MCTipoPago === "TRANSFER" && !data.transferDetails) {
      // Parent-level error for section display
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Transfer details are required",
        path: ["transferDetails"],
      });
      // Individual field errors
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Bank name is required",
        path: ["transferDetails", "TPBanco"],
      });

      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Account type is required",
        path: ["transferDetails", "TPTipoCuenta"],
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Account number is required",
        path: ["transferDetails", "TPNumeroCuenta"],
      });
    }
    if (data.MCTipoPago === "CHECK" && !data.checkDetails) {
      // Parent-level error for section display
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Check details are required",
        path: ["checkDetails"],
      });
      // Individual field errors
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Bank name is required",
        path: ["checkDetails", "CHPBanco"],
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Check number is required",
        path: ["checkDetails", "CHPNumeroCheque"],
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Check date is required",
        path: ["checkDetails", "CHPFechaCheque"],
      });
    }
  });

// Debit note form validation schema
export const debitNoteFormSchema = z.object({
  MCValor: z.coerce
    .number({
      required_error: "Debit amount is required",
    })
    .int("Amount must be a whole number")
    .positive("Debit amount must be greater than 0"),

  MCNroDocumento: z
    .string({ required_error: "Document number is required" })
    .trim()
    .min(1, "Document number is required")
    .max(40, "Document number cannot exceed 40 characters"),

  MCDescripcion: z
    .string({
      required_error: "Description is required",
    })
    .min(1, "Description is required")
    .max(255, "Description cannot exceed 255 characters"),
});

// Credit note form validation schema (simple)
export const creditNoteFormSchema = z.object({
  MCValor: z.coerce
    .number({ required_error: "Credit amount is required" })
    .int("Amount must be a whole number")
    .positive("Credit amount must be greater than 0"),
  MCNroDocumento: z
    .string({ required_error: "Document number is required" })
    .trim()
    .min(1, "Document number is required")
    .max(40, "Document number cannot exceed 40 characters"),
  MCDescripcion: z
    .string({ required_error: "Description is required" })
    .min(1, "Description is required")
    .max(255, "Description cannot exceed 255 characters"),
});

// Credit note with return form validation
export const creditNoteWithReturnFormSchema = z.object({
  MCNroDocumento: z
    .string({ required_error: "Document number is required" })
    .trim()
    .min(1, "Document number is required")
    .max(40, "Document number cannot exceed 40 characters"),
  MCDescripcion: z
    .string({ required_error: "Description is required" })
    .min(1, "Description is required")
    .max(255, "Description cannot exceed 255 characters"),
  items: z
    .array(
      z.object({
        FUId: z.number(),
        cantidad: z.number().positive(),
      }),
    )
    .min(1, "At least one item is required"),
});

// Infer types from schemas
export type PaymentFormData = z.infer<typeof paymentFormSchema>;
export type DebitNoteFormData = z.infer<typeof debitNoteFormSchema>;
export type CreditNoteFormData = z.infer<typeof creditNoteFormSchema>;
export type CreditNoteWithReturnFormData = z.infer<
  typeof creditNoteWithReturnFormSchema
>;
