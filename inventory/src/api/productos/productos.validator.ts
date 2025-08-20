import { z } from "zod";

export const crearProductoSchema = z.object({
  CKGrupoId: z.number().int().positive(),
  CKDescripcion: z.string().min(1).max(40),
  CKReferencia: z.string().max(20),
  CKUnidadMedidaId: z.number().int().positive(),
  CKPrecioPublico: z.number().nonnegative(),
  CKPrecioVenta1: z.number().nonnegative(),
  CKPrecioVenta2: z.number().nonnegative(),
  CKPorcenMargen: z.number().nonnegative().min(1).max(100),
  CKPorcenMargenTopeDesc: z.number().nonnegative().max(100),
  CKTopeDescuento: z.number().nonnegative(),
  CKIva: z.number().nonnegative().max(100).optional().default(0),
  CKExento: z.boolean().optional().default(false),
});

export const listProductosSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().optional(),
  grupoId: z.coerce.number().int().positive().optional(),
});

export const actualizarProductoSchema = crearProductoSchema.partial();

export type CrearProductoDto = z.infer<typeof crearProductoSchema>;
export type ActualizarProductoDto = z.infer<typeof actualizarProductoSchema>;
