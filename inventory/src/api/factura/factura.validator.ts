import { z } from "zod";
import { nullableOptional } from "../../utils/fns";

// ===== ESQUEMAS DE VALIDACIÓN (para middleware) =====

// Esquema para listado de facturas
export const listFacturasSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  search: z.string().optional(),
  estado: z
    .enum(["DRAFT", "EMITTED", "PAID", "OVERDUE", "CANCELLED"])
    .optional(),
  clienteId: z.coerce.number().int().positive().optional(),
  vendedorId: z.coerce.number().int().positive().optional(),
  fechaDesde: z.coerce.date().optional(),
  fechaHasta: z.coerce.date().optional(),
});

// Esquema para obtener factura por ID
export const getFacturaByIdSchema = z.object({
  id: z.coerce.number().int().positive("The ID must be a positive number"),
});

// Esquema para obtener factura por secuencia
export const getFacturaBySecuenciaSchema = z.object({
  secuencia: z.coerce
    .number()
    .int()
    .positive("The sequence must be a positive number"),
});

// Base schema for facturas (without refinements)
export const crearFacturaSchema = z.object({
  dispatchOrderId: z.coerce
    .number()
    .int()
    .positive("The dispatch order ID is required"),
});

// Esquema para crear devoluciones
export const crearFacturaDevolucionesSchema = z.object({
  devoluciones: z
    .array(
      z.object({
        DOUId: z.number().int().positive("Item ID is required"),
        DOUCantidad: z
          .number()
          .int()
          .positive("Quantity must be greater than 0")
          .max(999999, "Quantity cannot exceed 999999"),
      })
    )
    .min(1, "At least one return item is required"),
});

// Tipos para usar en el resto de la aplicación
export type ListFacturasQuery = z.infer<typeof listFacturasSchema>;
export type CrearFacturaDto = z.infer<typeof crearFacturaSchema>;
export type CrearFacturaDevolucionesDto = z.infer<
  typeof crearFacturaDevolucionesSchema
>;
