// src/api/periodo/periodo.validator.ts
import { z } from "zod";

const mesSchema = z
  .number({ coerce: true })
  .int()
  .min(1, "mes debe ser entre 1 y 12")
  .max(12, "mes debe ser entre 1 y 12");

const anoSchema = z
  .number({ coerce: true })
  .int()
  .min(0, "ano inválido")
  .max(99, "ano debe ser de 2 dígitos (ej. 25 para 2025)");

export const setPeriodoActivoSchema = z.object({
  mes: mesSchema,
  ano: anoSchema,
});

export const cierreQuerySchema = z.object({
  mes: mesSchema,
  ano: anoSchema,
});

export const cerrarMesSchema = z.object({
  mes: mesSchema,
  ano: anoSchema,
});
