import { z } from "zod";
import { TipoPropositoMovkar } from "../../generated/prisma/enums.js";

const inventoryAdjustmentIncompatibleFields = [
  "TPedido",
  "TFactura",
  "TProv",
  "TCliente",
  "TRequiere",
  "TRecalcular",
] as const;

export function normalizeInventoryAdjustmentData<
  T extends {
    TAjusteInventario?: boolean;
    TPedido?: boolean;
    TFactura?: boolean;
    TProv?: boolean;
    TCliente?: boolean;
    TRequiere?: boolean;
    TRecalcular?: boolean;
    TProposito?: TipoPropositoMovkar | null;
  },
>(data: T): T {
  if (!data.TAjusteInventario) return data;

  return {
    ...data,
    TPedido: false,
    TFactura: false,
    TProv: false,
    TCliente: false,
    TRequiere: false,
    TRecalcular: false,
    TProposito: null,
  };
}

const inventoryAdjustmentRefinement = (
  data: {
    TAjusteInventario?: boolean;
    TPedido?: boolean;
    TFactura?: boolean;
    TProv?: boolean;
    TCliente?: boolean;
    TRequiere?: boolean;
    TRecalcular?: boolean;
    TProposito?: TipoPropositoMovkar | null;
  },
  ctx: z.RefinementCtx,
) => {
  if (!data.TAjusteInventario) return;

  if (data.TProposito) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Purpose must be none for inventory adjustment movement types.",
      path: ["TProposito"],
    });
  }

  for (const field of inventoryAdjustmentIncompatibleFields) {
    if (data[field]) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${field} cannot be enabled for inventory adjustment movement types.`,
        path: [field],
      });
    }
  }
};

export const tipoMovimientoBaseSchema = z.object({
  TTipo: z
    .number({ required_error: "The type is required." })
    .refine((val) => val === 1 || val === 2, {
      message: "The type must be either 1 or 2.",
    }),
  TClase: z
    .number({ required_error: "The code is required." })
    .int()
    .min(1, { message: "The code must be at least 1." })
    .max(99, { message: "The code must be at most 99." }),
  TDescripcion: z
    .string({ required_error: "The description is required." })
    .min(1)
    .max(30),
  TAbreviatura: z
    .string({ required_error: "The abbreviation is required." })
    .min(1)
    .max(10),
  // TODO: Add TValor proximamente
  // TValor: z
  //   .number({ required_error: "The value is required." })
  //   .int()
  //   .min(0, { message: "The value must be at least 0." }),
  TAfecta: z.boolean({
    required_error: "You must indicate if it affects inventory.",
  }),
  TRequiere: z.boolean({
    required_error: "You must indicate if it requires a purchase order.",
  }),
  TPedido: z.boolean({
    required_error: "You must indicate if it requires a order.",
  }),
  TFactura: z.boolean({
    required_error: "You must indicate if it requires a invoice.",
  }),
  TProv: z.boolean({
    required_error: "You must indicate if it requires a provider.",
  }),
  TCliente: z.boolean({
    required_error: "You must indicate if it requires a client.",
  }),
  TRecalcular: z.boolean({
    required_error: "You must indicate if it requires a recalculation.",
  }),
  TAjusteInventario: z.boolean({
    required_error: "You must indicate if it is an inventory adjustment.",
  }).default(false),
  TProposito: z.nativeEnum(TipoPropositoMovkar).nullable().optional(),
});

export const tipoMovimientoSchema = tipoMovimientoBaseSchema
  .superRefine(inventoryAdjustmentRefinement)
  .transform(normalizeInventoryAdjustmentData);

export const actualizarTipoMovimientoSchema = tipoMovimientoBaseSchema
  .partial()
  .superRefine(inventoryAdjustmentRefinement);

export type TipoMovimientoDto = z.infer<typeof tipoMovimientoSchema>;
export type ActualizarTipoMovimientoDto = z.infer<
  typeof actualizarTipoMovimientoSchema
>;

export const listTiposMovimientoSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  search: z.string().optional().default(""),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
});

export type ListTiposMovimientoOptions = z.infer<
  typeof listTiposMovimientoSchema
>;
