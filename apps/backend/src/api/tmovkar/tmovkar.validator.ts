import { z } from "zod";
import { TipoPropositoMovkar } from "../../generated/prisma/enums.js";

export const tipoMovimientoSchema = z.object({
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
  TRecalcular: z.boolean({
    required_error: "You must indicate if it requires a recalculation.",
  }),
  TAjusteInventario: z.boolean({
    required_error: "You must indicate if it is an inventory adjustment.",
  }).default(false),
  TProposito: z.nativeEnum(TipoPropositoMovkar).nullable().optional(),
});

export const actualizarTipoMovimientoSchema = tipoMovimientoSchema.partial();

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
