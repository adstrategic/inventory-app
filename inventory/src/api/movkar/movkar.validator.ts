import { z } from "zod";

export const crearMovimientoSchema = z.object({
  // Se cambia kardexId por productoId y almacenId
  productoId: z.number().int().positive(),
  almacenId: z.number().int().positive(),

  tipoMovimientoId: z.number().int().positive(),
  fecha: z.string().datetime(),
  nroDocumento: z.number().int().positive(),
  cantidad: z.number().positive("La cantidad debe ser mayor a cero."),
  costoPrecio: z.number().nonnegative(),
  proveedorId: z.number().int().positive().optional(),
  clienteId: z.number().int().positive().optional(),
  ciudadId: z.number().int().positive(),
});

export const listMovimientosSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  productoId: z.coerce.number().int().positive().optional(),
  tipoMovimientoId: z.coerce.number().int().positive().optional(),
  nroDocumento: z.coerce.number().int().positive().optional(),
});

export const actualizarMovimientoSchema = crearMovimientoSchema.partial();

export type CrearMovimientoDto = z.infer<typeof crearMovimientoSchema>;
export type ActualizarMovimientoDto = z.infer<
  typeof actualizarMovimientoSchema
>;
