import { z } from "zod";

// The liquidation is addressed by the purchase order's org sequence, same as
// every other purchase-order route.
export const getLiquidationBySecuenciaSchema = z.object({
  secuencia: z.coerce
    .number()
    .int()
    .positive("The sequence must be a positive number"),
});

// Body for PATCH /:secuencia/notes — the free-text note printed on the
// liquidation document. Empty string clears the note.
export const updateLiquidationNotesSchema = z.object({
  notes: z
    .string()
    .max(1000, "Notes cannot exceed 1000 characters")
    .default(""),
});
