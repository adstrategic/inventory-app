import { z } from "zod";

export const crearMovimientoSchema = z
  .object({
    MVTipoMovimientoId: z
      .number({ required_error: "Movement type is required." })
      .int()
      .min(1, { message: "Movement type must be valid." }),

    MVLote: z
      .number({ required_error: "Lot number is required." })
      .int()
      .min(0, { message: "Lot must be greater than or equal to 0." })
      .optional(), // Ahora es opcional para soportar salidas manuales (puede ser 0)

    /** Lot document number when using single-lot manual exit (with MVLote + MVCantidad). */
    MVLoteNroDocumento: z.string().trim().min(1).optional(),

    MVProveedorId: z.number().int().optional().nullable(),

    MVClienteId: z.number().int().optional().nullable(),

    // Nuevos campos para selección manual de lotes
    modoSalida: z.enum(["automatico", "manual"]).optional(),

    lotesManual: z
      .array(
        z.object({
          lote: z.number().int().min(1, { message: "Lot number required." }),
          nroDocumento: z
            .string()
            .min(1, { message: "Document number required." }),
          cantidad: z
            .number()
            .min(0.01, { message: "Quantity must be greater than 0." }),
        }),
      )
      .optional(),

    MVFecha: z.coerce.date({ required_error: "Date is required." }).refine(
      (fecha) => {
        const hoy = new Date();
        const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

        // Validar que la fecha esté entre el inicio del mes actual y hoy
        return fecha >= inicioMes && fecha <= hoy;
      },
      {
        message:
          "Date must be between the start of the current month and today.",
      },
    ),

    MVPedido: z
      .number({ required_error: "Order number is required." })
      .min(0, { message: "Order must be greater than or equal to 0." })
      .max(999, { message: "Order cannot exceed 999." })
      .default(0),

    MVNroDocumento: z
      .string({ required_error: "Document number is required." })
      .trim()
      .max(100, { message: "Document number cannot exceed 100 characters." }),

    MVCantidad: z
      .number({ required_error: "Quantity is required." })
      .min(0.01, { message: "Quantity must be greater than 0." })
      .max(9999999, { message: "Quantity cannot exceed 7 digits." }),

    MVCostoPrecio: z
      .number({ required_error: "Cost/price is required." })
      .min(0, { message: "Cost/price must be greater than or equal to 0." })
      .max(999999999.99, { message: "Cost/price is too high." }),

    MVEsCostoTemporalCero: z.boolean().optional().default(false),

    MVCostoSalida: z
      .number()
      .min(0, { message: "Exit cost must be greater than or equal to 0." })
      .max(9999999.99, { message: "Exit cost is too high." })
      .optional(),

    MVDescuento: z
      .number()
      .min(0, { message: "Discount must be greater than or equal to 0." })
      .max(999999.99, { message: "Discount is too high." })
      .optional()
      .default(0),

    MVImpuesto: z
      .number()
      .min(0, { message: "Tax must be greater than or equal to 0." })
      .max(999999.99, { message: "Tax is too high." })
      .optional()
      .default(0),

    // Campos opcionales para el frontend
    descripcionProducto: z.string().optional(),
    referenciaProducto: z.string().optional(),
    nombreProveedor: z.string().optional(),
    nombreCliente: z.string().optional(),

    // Información adicional para validaciones
    invcaruniId: z.number().int().min(1),
    almacenId: z.number().int().min(1),
    ciudadId: z.number().int().min(1), // Requerido para KardexLote
  })
  .refine(
    (data) => {
      // Validación: Si es salida manual, requiere lotesManual O (MVLote + MVLoteNroDocumento)
      if (data.modoSalida !== "manual") return true;
      const hasLotesManual =
        data.lotesManual && data.lotesManual.length > 0;
      const hasSingleLot =
        (data.MVLote ?? 0) > 0 &&
        typeof data.MVLoteNroDocumento === "string" &&
        data.MVLoteNroDocumento.trim().length > 0;
      return hasLotesManual || hasSingleLot;
    },
    {
      message:
        "You must specify at least one lot (lotesManual or MVLote + MVLoteNroDocumento) when exit mode is manual.",
    },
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
        "Lot number must be greater than 0 when manual mode is not used.",
    },
  )
  .refine(
    (data) => {
      // Validación: Si MVEsCostoTemporalCero = true, entonces MVCostoPrecio debe ser 0
      // (solo aplica para entradas, pero validamos aquí ya que el campo es requerido)
      if (data.MVEsCostoTemporalCero === true && data.MVCostoPrecio !== 0) {
        return false;
      }
      return true;
    },
    {
      message: "Cost/price must be 0 when marked as temporary zero cost.",
      path: ["MVCostoPrecio"],
    },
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
        "Cost/price must be greater than 0 or you must check the temporary zero cost option.",
      path: ["MVCostoPrecio"],
    },
  );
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

// export const crearMovimientoCompletoSchema = z.object({
//   // Datos del movimiento
//   movimiento: movimientoKardexSchema,

// });

// export type MovimientoKardexDto = z.infer<typeof movimientoKardexSchema>;
/** Bulk create: array of movement DTOs (one per line), processed in one transaction. */
export const crearMovimientosBulkSchema = z.object({
  lineas: z
    .array(crearMovimientoSchema)
    .min(1, { message: "At least one line is required." })
    .max(500, { message: "Cannot exceed 500 lines per request." }),
});

export type CrearMovimientosBulkDto = z.infer<typeof crearMovimientosBulkSchema>;

export type BuscarMovimientosOptions = z.infer<typeof buscarMovimientosSchema>;
export type ValidarExistenciasDto = z.infer<typeof validarExistenciasSchema>;
export type CrearMovimientoDto = z.infer<typeof crearMovimientoSchema>;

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

export const actualizarCostoCeroSchema = z.object({
  nuevoCosto: z
    .number({ required_error: "New cost is required." })
    .min(0.01, { message: "New cost must be greater than 0." })
    .max(999999999.99, { message: "New cost is too high." }),
});

export const obtenerUltimoLoteSchema = z.object({
  invcaruniId: z.coerce.number().int().min(1),
  almacenId: z.coerce.number().int().min(1),
  nroDocumento: z.string().trim().max(100).optional(), // Optional for backward compatibility
});

export type ConsultarKardexDto = z.infer<typeof consultarKardexSchema>;
export type CalcularCostoPromedioDto = z.infer<
  typeof calcularCostoPromedioSchema
>;
export type ActualizarCostoCeroDto = z.infer<typeof actualizarCostoCeroSchema>;
