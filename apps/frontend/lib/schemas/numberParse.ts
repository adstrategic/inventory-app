import { z, ZodTypeAny } from "zod";

export const zodInputStringPipe = (zodPipe: ZodTypeAny) =>
  z
    .string()
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .refine((value) => value === null || !isNaN(Number(value)), {
      message: "Invalid number",
    })
    .transform((value) => (value === null ? null : Number(value)))
    .pipe(zodPipe);
