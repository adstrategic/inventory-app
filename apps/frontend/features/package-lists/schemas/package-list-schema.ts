import { z } from "zod";

// A single PO product line as edited in the reception form. The display fields
// (descripcion/cantidadPedida/yaRecibido/restante) ride along so the schema can
// validate the effective received quantity without extra lookups.
export const packageListLineSchema = z.object({
  POUId: z.number(),
  descripcion: z.string(),
  cantidadPedida: z.number().nullable(),
  yaRecibido: z.number(),
  restante: z.number().nullable(),
  /**
   * Negotiated PO price, which the reception enters stock at. Read-only here —
   * it is corrected on the purchase order, not while receiving. Null means the
   * PO line has no price, which blocks receiving that line.
   */
  vrUnitario: z.number().nullable(),
  included: z.boolean(),
  receiveRemaining: z.boolean(),
  cantidadRecibida: z.number().nullable(),
});

export const packageListSchema = z
  .object({
    // From the physical document, which may be alphanumeric ("PL-2026-04A").
    PLGNro: z
      .string({ required_error: "Package list number is required" })
      .trim()
      .min(1, "Package list number is required")
      .max(50, "Package list number must be 50 characters or less"),
    PLGFechaRecepcion: z.coerce.date({
      required_error: "Reception date is required",
    }),
    PLGObservaciones: z.string().max(255).nullish(),
    lineas: z.array(packageListLineSchema),
  })
  .superRefine((data, ctx) => {
    const included = data.lineas.filter((line) => line.included);
    if (included.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["lineas"],
        message: "Include at least one product line to receive",
      });
    }
    data.lineas.forEach((line, idx) => {
      if (!line.included) return;
      const qty = line.receiveRemaining ? line.restante : line.cantidadRecibida;
      if (qty == null || qty <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["lineas", idx, "cantidadRecibida"],
          message: "Enter a quantity greater than 0",
        });
      }
      // Reception is costed at the PO price, so it has to exist. Mirrors the
      // backend check in registrarPackageList.
      if (line.vrUnitario == null || line.vrUnitario <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["lineas", idx, "vrUnitario"],
          message: "Set a unit price on the purchase order before receiving",
        });
      }
    });
  });

export type PackageListFormData = z.infer<typeof packageListSchema>;
export type PackageListLineFormData = z.infer<typeof packageListLineSchema>;
