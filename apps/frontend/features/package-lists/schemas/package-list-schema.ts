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
   * PO line has no price, which blocks receiving that line unless the order is
   * Open Price (see createPackageListSchema).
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
    // z.date, not z.coerce.date: the picker hands over a real Date, and coercion
    // would turn a missing value into `new Date(undefined)` — an Invalid Date
    // object, which passes the required check and reports "Invalid date" instead
    // of the message below.
    PLGFechaRecepcion: z.date({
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
    });
  });

export type PackageListFormData = z.infer<typeof packageListSchema>;
export type PackageListLineFormData = z.infer<typeof packageListLineSchema>;

/** Local-midnight bounds the reception date has to sit between. */
export interface ReceptionDateBounds {
  /** Purchase order date, or the start of the active period — whichever is later. */
  minDate: Date;
  /** Today, or the end of the active period — whichever is earlier. */
  maxDate: Date;
  /** Label of the active period, for the message when the date falls outside it. */
  periodoLabel: string;
}

/** Midnight-local copy, so a date is compared as a day and not as an instant. */
const toDay = (d: Date) => {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

const formatDay = (d: Date) => toDay(d).toLocaleDateString();

/**
 * The reception date carries real weight: it is the only date a user types that
 * ends up on an inventory movement. The calendar already refuses anything
 * outside these bounds, but the form has to refuse it too — the picker can be
 * bypassed by a stale default when the active period changes under the form,
 * and the backend rejects the same three cases in registrarPackageList.
 */
export const createPackageListSchema = (
  bounds: ReceptionDateBounds,
  { openPrice = false }: { openPrice?: boolean } = {},
) =>
  packageListSchema.superRefine((data, ctx) => {
    // Reception is costed at the PO price, so it has to exist — except on an
    // OPEN PRICE order, whose unpriced lines enter at a temporary zero cost
    // until the supplier invoice sets it. Mirrors registrarPackageList.
    if (!openPrice) {
      data.lineas.forEach((line, idx) => {
        if (!line.included) return;
        if (line.vrUnitario == null || line.vrUnitario <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["lineas", idx, "vrUnitario"],
            message: "Set a unit price on the purchase order before receiving",
          });
        }
      });
    }

    const day = toDay(data.PLGFechaRecepcion).getTime();
    const min = toDay(bounds.minDate).getTime();
    const max = toDay(bounds.maxDate).getTime();

    if (day > max) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["PLGFechaRecepcion"],
        message:
          toDay(bounds.maxDate).getTime() < toDay(new Date()).getTime()
            ? `Goods can only be received up to ${formatDay(bounds.maxDate)}, the last day of ${bounds.periodoLabel}`
            : "The reception date cannot be in the future",
      });
      return;
    }

    if (day < min) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["PLGFechaRecepcion"],
        message: `The reception date cannot be earlier than ${formatDay(bounds.minDate)}`,
      });
    }
  });
