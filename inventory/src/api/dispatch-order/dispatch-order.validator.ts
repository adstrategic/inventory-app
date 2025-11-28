import { z } from "zod";
import { nullableOptional } from "../../utils/fns";

// ===== ESQUEMAS DE VALIDACIÓN (para middleware) =====

export const dispatchOrderItemSchema = z.object({
  DOUInvcaruniId: z
    .number({
      required_error: "Product is required",
    })
    .int()
    .positive("Product is required"),
  DOUCantidad: z
    .number({
      required_error: "Quantity is required",
    })
    .positive("Quantity must be greater than 0")
    .max(999999, "Quantity cannot exceed 999999"),
  DOUVrUnitario: z
    .number({
      required_error: "Unit price is required",
    })
    .nonnegative("Unit price cannot be negative")
    .max(9999999.99, "Unit price cannot exceed 9999999.99"),
  DOUDescuento: z
    .number()
    .min(0, "Discount cannot be negative")
    .max(100, "Discount cannot exceed 100%")
    .default(0),
  DOUTieneImpuesto: z.boolean(),

  // Optional lot number for manual selection
  DOULote: nullableOptional(z.coerce.number().int().positive()),
});

// Esquema para listado de dispatch orders
export const listDispatchOrdersSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  search: z.string().optional(),
  estado: z
    .enum(["DRAFT", "EMITTED", "DISPATCHED", "INVOICED", "CANCELLED"])
    .optional(),
  clienteId: z.coerce.number().int().positive().optional(),
  vendedorId: z.coerce.number().int().positive().optional(),
  fechaDesde: z.coerce.date().optional(),
  fechaHasta: z.coerce.date().optional(),
});

// Esquema para obtener dispatch order por ID
export const getDispatchOrderByIdSchema = z.object({
  id: z.coerce.number().int().positive("The ID must be a positive number"),
});

// Esquema para obtener dispatch order por secuencia
export const getDispatchOrderBySecuenciaSchema = z.object({
  secuencia: z.coerce
    .number()
    .int()
    .positive("The sequence must be a positive number"),
});

// Esquema para obtener item por ID
export const getDispatchOrderItemByIdSchema = z.object({
  itemId: z.coerce
    .number()
    .int()
    .positive("The item ID must be a positive number"),
});

// Base schema for dispatch orders (without refinements)
const dispatchOrderBaseSchema = z.object({
  // Vendor data (nullable)
  DOGVendedorId: nullableOptional(
    z.coerce
      .number({ required_error: "Vendor ID is required" })
      .int()
      .positive("Vendor ID must be a positive number")
  ),

  // Customer data
  DOGClienteId: z.coerce
    .number({ required_error: "Customer ID is required" })
    .int()
    .positive("Customer ID must be a positive number"),

  // Payment type (CONTADO, CANJE, CREDITO)
  DOGPago: z.enum(["CONTADO", "CANJE", "CREDITO"]),

  // Payment conditions (required if DOGPago = CREDITO)
  DOGCondicion1: z
    .string()
    .max(40, "Condition must be 40 characters or less")
    .optional(),
  DOGCondicion2: z
    .string()
    .max(40, "Condition must be 40 characters or less")
    .optional(),
  DOGCondicion3: z
    .string()
    .max(40, "Condition must be 40 characters or less")
    .optional(),

  // Other header fields
  DOGTipo: z.number().int().default(1),
  DOGZona: z.number().int().default(0),
  DOGTelefono1: z
    .string()
    .min(1, "Phone is required")
    .regex(/^\+?[1-9]\d{1,14}$/, "Please enter a valid phone number"),
  DOGTelefono2: nullableOptional(
    z.string().regex(/^\+?[1-9]\d{1,14}$/, "Please enter a valid phone number")
  ),
  DOGCorreo1: z
    .string({ required_error: "Email 1 is required" })
    .email("Email 1 must be a valid email"),

  DOGCorreo2: nullableOptional(
    z.string().email("Email 2 must be a valid email")
  ),
  DOGDireccionEntrega: z
    .string()
    .max(100, "Delivery address must be 100 characters or less")
    .default(""),
  DOGCiudadId: z
    .number({
      required_error: "Delivery city is required",
    })
    .int()
    .positive("Please select a delivery city"),
  DOGFechaCreado: z.coerce.date({ required_error: "Issue date is required" }),
  // DOGModoSalida: z.enum(["MANUAL", "AUTOMATICO"]),
  // Server expects 'dispatchOrderU' array in request
  dispatchOrderU: z
    .array(dispatchOrderItemSchema)
    .min(1, "At least one item is required")
    .max(999, "Cannot exceed 999 dispatchOrderU"),
});

// Esquema para la creación de dispatch order (DRAFT) - with refinement
export const crearDispatchOrderSchema = dispatchOrderBaseSchema.refine(
  (data) => {
    // Si es crédito (DOGPago = CREDITO), debe tener al menos una condición
    if (data.DOGPago === "CREDITO") {
      return data.DOGCondicion1 || data.DOGCondicion2 || data.DOGCondicion3;
    }
    return true;
  },
  {
    message:
      "At least one payment condition is required for credit dispatch orders",
    path: ["DOGCondicion1"],
  }
);
// .refine(
//   (data) => {
//     // Si es modo manual, todos los items deben tener DOULote
//     if (data.DOGModoSalida === "MANUAL") {
//       return data.dispatchOrderU.every(
//         (item) => item.DOULote && item.DOULote > 0
//       );
//     }
//     return true;
//   },
//   {
//     message:
//       "All items must have a lot selected when manual selection is enabled",
//     path: ["dispatchOrderU"],
//   }
// )
// .refine(
//   (data) => {
//     // Si es modo manual, no puede haber combinaciones duplicadas de producto+lote
//     if (data.DOGModoSalida === "MANUAL") {
//       const combinations = new Set<string>();
//       for (const item of data.dispatchOrderU) {
//         if (item.DOUInvcaruniId && item.DOULote) {
//           const key = `${item.DOUInvcaruniId}-${item.DOULote}`;
//           if (combinations.has(key)) {
//             return false;
//           }
//           combinations.add(key);
//         }
//       }
//     }
//     return true;
//   },
//   {
//     message:
//       "Cannot have duplicate product and lot combinations in manual mode",
//     path: ["dispatchOrderU"],
//   }
// );

// Esquema para la actualización de dispatch order (solo DRAFT)
export const actualizarDispatchOrderSchema = dispatchOrderBaseSchema
  .partial()
  .omit({
    dispatchOrderU: true,
  });

// Esquema para emitir dispatch order (cambiar estado a EMITTED)
export const emitirDispatchOrderSchema = dispatchOrderBaseSchema
  .partial()
  .extend({
    dispatchOrderU: z
      .array(dispatchOrderItemSchema)
      .min(1, "At least one item is required")
      .max(999, "Cannot exceed 999 items")
      .optional(),
  });

// ===== NUEVOS ESQUEMAS PARA PERSISTENCIA EN TIEMPO REAL =====

// Esquema para crear solo el header (sin items)
export const crearDispatchOrderHeaderSchema = dispatchOrderBaseSchema.omit({
  dispatchOrderU: true,
});

// Esquema para agregar un item
export const agregarDispatchOrderItemSchema = z.object({
  DOUInvcaruniId: z
    .number({
      required_error: "Product is required",
    })
    .int()
    .positive("Product is required"),
  DOUCantidad: z
    .number({
      required_error: "Quantity is required",
    })
    .positive("Quantity must be greater than 0")
    .max(999999, "Quantity cannot exceed 999999"),
  DOUVrUnitario: z
    .number({
      required_error: "Unit price is required",
    })
    .nonnegative("Unit price cannot be negative")
    .max(9999999.99, "Unit price cannot exceed 9999999.99"),
  DOUDescuento: z
    .number()
    .min(0, "Discount cannot be negative")
    .max(100, "Discount cannot exceed 100%")
    .default(0),
  DOUTieneImpuesto: z.boolean(),
  DOULote: nullableOptional(z.coerce.number().int().positive()),
  DOUModoSalida: z.enum(["MANUAL", "AUTOMATICO"]),
  DOUReservar: z.boolean().optional().default(false),
});

// Esquema para actualizar un item completo (todos los campos opcionales)
export const actualizarDispatchOrderItemSchema = z
  .object({
    DOUCantidad: z
      .number()
      .positive("Quantity must be greater than 0")
      .max(999999, "Quantity cannot exceed 999999")
      .optional(),
    DOUVrUnitario: z
      .number()
      .nonnegative("Unit price cannot be negative")
      .max(9999999.99, "Unit price cannot exceed 9999999.99")
      .optional(),
    DOUDescuento: z
      .number()
      .min(0, "Discount cannot be negative")
      .max(100, "Discount cannot exceed 100%")
      .optional(),
    DOUTieneImpuesto: z.boolean().optional(),
    DOULote: nullableOptional(z.coerce.number().int().positive()),
    DOUDetalle: z.string().optional(),
    DOUReservar: z.boolean().optional(),
  })
  .refine(
    (data) => {
      // Al menos un campo debe estar presente
      return (
        data.DOUCantidad !== undefined ||
        data.DOUVrUnitario !== undefined ||
        data.DOUDescuento !== undefined ||
        data.DOUTieneImpuesto !== undefined ||
        data.DOULote !== undefined ||
        data.DOUDetalle !== undefined ||
        data.DOUReservar !== undefined
      );
    },
    {
      message: "At least one field must be provided for update",
    }
  );

// Tipos para usar en el resto de la aplicación
export type CrearDispatchOrderDto = z.infer<typeof crearDispatchOrderSchema>;
export type ActualizarDispatchOrderDto = z.infer<
  typeof actualizarDispatchOrderSchema
>;
export type EmitirDispatchOrderDto = z.infer<typeof emitirDispatchOrderSchema>;
export type DispatchOrderItemDto = z.infer<typeof dispatchOrderItemSchema>;
export type ListDispatchOrdersQuery = z.infer<typeof listDispatchOrdersSchema>;
export type CrearDispatchOrderHeaderDto = z.infer<
  typeof crearDispatchOrderHeaderSchema
>;
export type AgregarDispatchOrderItemDto = z.infer<
  typeof agregarDispatchOrderItemSchema
>;
export type ActualizarDispatchOrderItemDto = z.infer<
  typeof actualizarDispatchOrderItemSchema
>;
