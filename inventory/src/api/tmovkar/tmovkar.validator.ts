import { z } from "zod";

export const tipoMovimientoSchema = z.object({
  TDescripcion: z
    .string({ required_error: "The description is required." })
    .min(1)
    .max(30),
  TAbreviatura: z
    .string({ required_error: "The abbreviation is required." })
    .min(1)
    .max(4),
  TAfecta: z.boolean({
    required_error: "You must indicate if it affects inventory.",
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
