import { z } from "zod";

export const movimientoKardexSchema = z
  .object({
    MVTipoMovimientoId: z
      .number({ required_error: "El tipo de movimiento es requerido." })
      .int()
      .min(1, { message: "El tipo de movimiento debe ser válido." }),

    MVLote: z
      .number({ required_error: "El número de lote es requerido." })
      .int()
      .min(0, { message: "El lote debe ser mayor o igual a 0." })
      .optional(), // Ahora es opcional para soportar salidas manuales (puede ser 0)

    MVProveedorId: z.number().int().optional().nullable(),

    MVClienteId: z.number().int().optional().nullable(),

    // Nuevos campos para selección manual de lotes
    modoSalida: z
      .enum(["automatico", "manual"])
      .optional()
      .default("automatico"),

    lotesManual: z
      .array(
        z.object({
          lote: z
            .number()
            .int()
            .min(1, { message: "El lote debe ser mayor a 0." }),
          cantidad: z
            .number()
            .min(0.01, { message: "La cantidad debe ser mayor a 0." }),
        })
      )
      .optional(),

    MVFecha: z
      .string({ required_error: "La fecha es requerida." })
      .transform((str) => new Date(str))
      .refine((fecha) => !isNaN(fecha.getTime()), {
        message: "Formato de fecha inválido.",
      })
      .refine(
        (fecha) => {
          const hoy = new Date();
          const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

          // Validar que la fecha esté entre el inicio del mes actual y hoy
          return fecha >= inicioMes && fecha <= hoy;
        },
        {
          message:
            "La fecha debe estar entre el inicio del mes actual y la fecha de hoy.",
        }
      ),

    MVPedido: z
      .number({ required_error: "El número de pedido es requerido." })
      .min(0, { message: "El pedido debe ser mayor o igual a 0." })
      .max(999, { message: "El pedido no puede exceder 999." })
      .default(0),

    MVNroDocumento: z
      .number({ required_error: "El número de documento es requerido." })
      .min(1, { message: "El número de documento debe ser mayor a 0." })
      .max(9999999, {
        message: "El número de documento no puede exceder 7 dígitos.",
      }),

    MVCantidad: z
      .number({ required_error: "La cantidad es requerida." })
      .min(0.01, { message: "La cantidad debe ser mayor a 0." })
      .max(9999999, { message: "La cantidad no puede exceder 7 dígitos." }),

    MVCostoPrecio: z
      .number({ required_error: "El costo/precio es requerido." })
      .min(0, { message: "El costo/precio debe ser mayor o igual a 0." })
      .max(999999999.99, { message: "El costo/precio es demasiado alto." }),

    MVEsCostoTemporalCero: z.boolean().optional().default(false),

    MVCostoSalida: z
      .number()
      .min(0, { message: "El costo de salida debe ser mayor o igual a 0." })
      .max(9999999.99, { message: "El costo de salida es demasiado alto." })
      .optional(),

    MVDescuento: z
      .number()
      .min(0, { message: "El descuento debe ser mayor o igual a 0." })
      .max(999999.99, { message: "El descuento es demasiado alto." })
      .optional()
      .default(0),

    MVImpuesto: z
      .number()
      .min(0, { message: "El impuesto debe ser mayor o igual a 0." })
      .max(999999.99, { message: "El impuesto es demasiado alto." })
      .optional()
      .default(0),

    // Campos requeridos para la lógica de negocio
    kardexLoteId: z
      .number({ required_error: "El ID del kardex lote es requerido." })
      .int()
      .min(1, { message: "El ID del kardex lote debe ser válido." }),

    // Campos opcionales para el frontend
    descripcionProducto: z.string().optional(),
    referenciaProducto: z.string().optional(),
    nombreProveedor: z.string().optional(),
    nombreCliente: z.string().optional(),
  })
  .refine(
    (data) => {
      // Validación: Si es salida manual, lotesManual es requerido
      if (
        data.modoSalida === "manual" &&
        (!data.lotesManual || data.lotesManual.length === 0)
      ) {
        return false;
      }
      return true;
    },
    {
      message:
        "Debe especificar al menos un lote cuando el modo de salida es manual.",
    }
  )
  .refine(
    (data) => {
      // Validación: Si NO es salida manual, MVLote debe ser mayor a 0
      if (
        data.modoSalida !== "manual" &&
        data.modoSalida !== "automatico" &&
        (!data.MVLote || data.MVLote <= 0)
      ) {
        return false;
      }
      // Si es salida manual, MVLote puede ser 0
      return true;
    },
    {
      message:
        "El número de lote debe ser mayor a 0 cuando no se usa el modo manual.",
    }
  )
  .refine(
    (data) => {
      // Validación: Si MVEsCostoTemporalCero = true, entonces MVCostoPrecio debe ser 0
      if (data.MVEsCostoTemporalCero === true && data.MVCostoPrecio !== 0) {
        return false;
      }
      return true;
    },
    {
      message:
        "El costo/precio debe ser 0 cuando se marca como costo temporal cero.",
      path: ["MVCostoPrecio"],
    }
  )
  .refine(
    (data) => {
      // Validación: Si MVEsCostoTemporalCero = false y el costo es 0, debe fallar
      // (solo para entradas, ya que las salidas pueden tener costo 0)
      if (data.MVEsCostoTemporalCero === false && data.MVCostoPrecio === 0) {
        return false;
      }
      return true;
    },
    {
      message:
        "El costo/precio debe ser mayor a 0 o debe marcar la opción de costo temporal cero.",
      path: ["MVCostoPrecio"],
    }
  );

export const actualizarMovimientoKardexSchema = z.object({
  MVTipoMovimientoId: z.number().int().min(1).optional(),
  MVLote: z.number().int().min(1).optional(),
  MVProveedorId: z.number().int().optional().nullable(),
  MVClienteId: z.number().int().optional().nullable(),
  MVFecha: z
    .string()
    .transform((str) => new Date(str))
    .refine((fecha) => !isNaN(fecha.getTime()), {
      message: "Formato de fecha inválido.",
    })
    .refine(
      (fecha) => {
        const hoy = new Date();
        const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

        return fecha >= inicioMes && fecha <= hoy;
      },
      {
        message:
          "La fecha debe estar entre el inicio del mes actual y la fecha de hoy.",
      }
    )
    .optional(),
  MVPedido: z.number().min(0).max(999).optional(),
  MVNroDocumento: z.number().min(1).max(9999999).optional(),
  MVCantidad: z.number().min(0.01).max(9999999).optional(),
  MVCostoPrecio: z.number().min(0).max(999999999.99).optional(),
  MVCostoSalida: z.number().min(0).max(9999999.99).optional(),
  MVDescuento: z.number().min(0).max(999999.99).optional(),
  MVImpuesto: z.number().min(0).max(999999.99).optional(),
});

export const buscarMovimientosSchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().optional().default(""),
  tipoMovimiento: z.coerce.number().int().optional(),
  fechaInicio: z.coerce.date().optional(),
  fechaFin: z.coerce.date().optional(),
  kardexLoteId: z.coerce.number().int().optional(),
  proveedorId: z.coerce.number().int().optional(),
  clienteId: z.coerce.number().int().optional(),
  nroDocumento: z.coerce.number().optional(),
});

export const validarExistenciasSchema = z.object({
  kardexLoteId: z.number().int().min(1),
  cantidad: z.number().min(0.01),
  tipoMovimiento: z.number().int().min(1).max(2), // 1=Entrada, 2=Salida
});

export const crearMovimientoCompletoSchema = z.object({
  // Datos del movimiento
  movimiento: movimientoKardexSchema,
  // Información adicional para validaciones
  invcaruniId: z.number().int().min(1),
  almacenId: z.number().int().min(1),
  ciudadId: z.number().int().min(1), // Requerido para KardexLote
  // Control de fecha para kardex detallado
  fechaKardex: z.string().transform((str) => new Date(str)),
});

export type MovimientoKardexDto = z.infer<typeof movimientoKardexSchema>;
export type ActualizarMovimientoKardexDto = z.infer<
  typeof actualizarMovimientoKardexSchema
>;
export type BuscarMovimientosOptions = z.infer<typeof buscarMovimientosSchema>;
export type ValidarExistenciasDto = z.infer<typeof validarExistenciasSchema>;
export type CrearMovimientoCompletoDto = z.infer<
  typeof crearMovimientoCompletoSchema
>;

// Schemas auxiliares para operaciones específicas
export const consultarKardexSchema = z.object({
  invcaruniId: z.number().int().min(1),
  almacenId: z.number().int().min(1),
  lote: z.number().int().min(1),
  ciudadId: z.number().int().min(1),
  fechaInicio: z
    .string()
    .transform((str) => new Date(str))
    .optional(),
  fechaFin: z
    .string()
    .transform((str) => new Date(str))
    .optional(),
});

export const calcularCostoPromedioSchema = z.object({
  kardexLoteId: z.number().int().min(1),
  nuevaCantidad: z.number().min(0.01),
  nuevoCosto: z.number().min(0),
  tipoOperacion: z.enum(["entrada", "salida"]),
});

export type ConsultarKardexDto = z.infer<typeof consultarKardexSchema>;
export type CalcularCostoPromedioDto = z.infer<
  typeof calcularCostoPromedioSchema
>;
