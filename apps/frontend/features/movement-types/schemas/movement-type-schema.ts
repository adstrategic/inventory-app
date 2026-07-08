import { TipoMovimiento, TipoPropositoMovkar } from "../types/server-types";
import { z } from "zod";

// Movement type form validation schema
export const movementTypeFormSchema = z.object({
  // Required fields
  TTipo: z
    .number({
      required_error: "Movement type is required",
    })
    .min(1, "Type must be 1 (Entry) or 2 (Exit)")
    .max(2, "Type must be 1 (Entry) or 2 (Exit)"),

  TClase: z
    .number({
      required_error: "Movement class is required",
    })
    .int("Class must be a whole number")
    .min(1, "Class must be between 1 and 99")
    .max(99, "Class must be between 1 and 99"),

  TDescripcion: z
    .string()
    .min(1, "Description is required")
    .max(50, "Description cannot exceed 50 characters"),

  TAbreviatura: z
    .string()
    .min(1, "Abbreviation is required")
    .max(10, "Abbreviation cannot exceed 10 characters"),

  // Optional purpose field
  TProposito: z.nativeEnum(TipoPropositoMovkar).optional().nullable(),

  // Boolean configuration fields
  TAfecta: z.boolean().default(true),
  TPedido: z.boolean().default(false),
  TFactura: z.boolean().default(false),
  TProv: z.boolean().default(false),
  TCliente: z.boolean().default(false),
  TRequiere: z.boolean().default(false),
  TRecalcular: z.boolean().default(false),
  TAjusteInventario: z.boolean().default(false),
}).superRefine((data, ctx) => {
  if (!data.TAjusteInventario) return;

  if (data.TProposito) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Purpose must be none for inventory adjustment movement types.",
      path: ["TProposito"],
    });
  }

  const incompatibleFlags: Array<{
    field: keyof MovementTypeFormData;
    label: string;
  }> = [
    { field: "TPedido", label: "Requires Client Purchase Order" },
    { field: "TFactura", label: "Requires Invoice" },
    { field: "TProv", label: "Requires Supplier" },
    { field: "TCliente", label: "Requires Client" },
    { field: "TRequiere", label: "Requires Supplier Purchase Order" },
    { field: "TRecalcular", label: "Requires Recalculation of Average Cost" },
  ];

  for (const { field, label } of incompatibleFlags) {
    if (data[field]) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${label} cannot be enabled for inventory adjustment movement types.`,
        path: [field],
      });
    }
  }
});

// Infer the type from the schema
export type MovementTypeFormData = z.infer<typeof movementTypeFormSchema>;
export type ActualizarMovementTypeData = Partial<MovementTypeFormData>;

// Transform API data to form format (for editing)
export function transformFromApiFormat(
  apiData: TipoMovimiento
): MovementTypeFormData {
  return {
    TTipo: apiData.TTipo,
    TClase: apiData.TClase,
    TDescripcion: apiData.TDescripcion,
    TAbreviatura: apiData.TAbreviatura,
    TAfecta: apiData.TAfecta,
    TPedido: apiData.TPedido,
    TFactura: apiData.TFactura,
    TProv: apiData.TProv,
    TCliente: apiData.TCliente ?? false,
    TRequiere: apiData.TRequiere,
    TRecalcular: apiData.TRecalcular,
    TAjusteInventario: apiData.TAjusteInventario,
    // Include TProposito only if it's null/undefined (can be assigned)
    // Otherwise exclude it (immutable once assigned)
    TProposito:
      apiData.TProposito === null || apiData.TProposito === undefined
        ? undefined
        : apiData.TProposito,
  };
}
