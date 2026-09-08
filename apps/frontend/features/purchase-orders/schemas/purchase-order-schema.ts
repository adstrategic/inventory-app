import { z } from "zod";

export const purchaseOrderHeaderSchema = z
  .object({
    POGProveedorId: z
      .number({ required_error: "Supplier is required" })
      .int()
      .positive("Supplier is required"),
    POGTipo: z.enum(["MAIN", "SECONDARY"], {
      required_error: "Purchase order type is required",
    }),
    POGParentPurchaseOrderId: z.number().int().positive().nullish(),
    POGCorreo1: z
      .string({ required_error: "Email is required" })
      .email("Must be a valid email"),
    POGCorreo2: z.string().email("Must be a valid email").nullish().or(z.literal("")),
    POGTelefono1: z.string().nullish().or(z.literal("")),
    POGCiudadId: z.number().int().positive().nullish(),
    POGContacto: z.string().max(100).nullish(),
    POGObservaciones: z.string().max(255).nullish(),
    // z.date, not z.coerce.date: the picker supplies a real Date, and coercion
    // turns a missing value into `new Date(undefined)` — an Invalid Date object,
    // which satisfies the required check and surfaces as "Invalid date" instead
    // of the message below.
    POGFechaCreado: z.date({ required_error: "Created date is required" }),
    // Negotiated terms printed on the purchase order PDF — all free text.
    POGFechaEnvio: z.string().max(150).nullish(),
    POGTerminosPago: z.string().max(50).nullish(),
    POGTerminoVenta: z.string().max(50).nullish(),
    POGTerminosNegociacion: z.string().max(50).nullish(),
  })
  .refine(
    (data) =>
      data.POGTipo !== "SECONDARY" || Boolean(data.POGParentPurchaseOrderId),
    {
      message: "A secondary purchase order requires a main purchase order",
      path: ["POGParentPurchaseOrderId"],
    },
  );

export const purchaseOrderItemSchema = z.object({
  POUInvcaruniId: z.number().int().positive().nullish(),
  POUDescripcion: z.string().max(100).default(""),
  POUCantidad: z.number().positive().max(999999).nullish(),
  POUValorUnitario: z.number().nonnegative().max(9999999).nullish(),
});

export type PurchaseOrderHeaderFormData = z.infer<
  typeof purchaseOrderHeaderSchema
>;
export type PurchaseOrderItemFormData = z.infer<typeof purchaseOrderItemSchema>;
