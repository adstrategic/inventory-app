import { z } from "zod";
import { TipoMovimiento } from "../types/server-types";

// Schema base (sin validaciones condicionales que requieren tiposMovimiento)
const baseMovementFormSchema = z
  .object({
    MVTipoMovimientoId: z.coerce
      .number({
        required_error: "Select the movement type",
        invalid_type_error: "Select the movement type",
      })
      .int()
      .positive(),
    invcaruniId: z.coerce
      .number({
        required_error: "Select the product",
        invalid_type_error: "Select the product",
      })
      .int()
      .positive(),
    almacenId: z.coerce
      .number({
        required_error: "Select the warehouse",
        invalid_type_error: "Select the warehouse",
      })
      .int()
      .positive(),
    ciudadId: z.coerce
      .number({
        required_error: "Select the city",
        invalid_type_error: "Select the city",
      })
      .int()
      .positive(),
    MVClienteId: z.coerce.number().optional(),
    MVProveedorId: z.coerce.number().optional(),
    MVLote: z.coerce.number().min(1, "Lot must be greater than 0").optional(),
    MVFecha: z
      .date({
        required_error: "Select the movement date",
      })
      .refine(
        (fecha) => {
          const hoy = new Date();
          const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

          return fecha >= inicioMes && fecha <= hoy;
        },
        {
          message:
            "Date must be between the start of the current month and today",
        }
      ),
    MVCantidad: z.coerce
      .number()
      .min(0.01, "Quantity must be greater than 0")
      .optional(),
    MVCostoPrecio: z.coerce
      .number()
      .min(0, "Cost/price must be greater than or equal to 0"),
    MVEsCostoTemporalCero: z.boolean().default(false),
    MVCostoSalida: z.coerce
      .number()
      .min(0, "Sale cost must be greater than or equal to 0")
      .optional(),
    MVNroDocumento: z.coerce
      .number({
        required_error: "Document number is required",
        invalid_type_error: "Document number must be a positive integer",
      })
      .int()
      .positive(),
    MVPedido: z.coerce
      .number({
        required_error: "Purchase Order is required",
        invalid_type_error: "Purchase Order must be a positive integer",
      })
      .int()
      .positive(),
    MVDescuento: z.coerce.number().min(0).default(0),
    MVImpuesto: z.coerce.number().min(0).default(0),
    // Nuevos campos para salida manual
    modoSalida: z
      .enum(["automatico", "manual"])
      .optional()
      .default("automatico"),
    lotesManual: z
      .array(
        z.object({
          lote: z.number(),
          cantidad: z.number(),
        })
      )
      .optional(),
  })
  .refine(
    (data) => {
      // Si es salida manual, lotesManual es requerido
      if (data.modoSalida === "manual") {
        return data.lotesManual && data.lotesManual.length > 0;
      }
      return true;
    },
    {
      message: "You must select at least one lot when exit mode is manual",
      path: ["lotesManual"],
    }
  )
  .refine(
    (data) => {
      // Si NO es salida manual ni automatica, lote es requerido
      if (data.modoSalida !== "manual" && data.modoSalida !== "automatico") {
        return data.MVLote !== undefined && data.MVLote > 0;
      }
      return true;
    },
    {
      message: "Lot number is required",
      path: ["MVLote"],
    }
  )
  .refine(
    (data) => {
      // Si NO es salida manual, cantidad es requerida
      if (data.modoSalida !== "manual") {
        return data.MVCantidad !== undefined && data.MVCantidad > 0;
      }
      return true;
    },
    {
      message: "Quantity is required",
      path: ["MVCantidad"],
    }
  )
  .refine(
    (data) => {
      // Si esCostoTemporalCero = true, entonces costoPrecio debe ser 0
      if (data.MVEsCostoTemporalCero === true && data.MVCostoPrecio !== 0) {
        return false;
      }
      return true;
    },
    {
      message: "Cost/price must be 0 when marked as temporary zero cost",
      path: ["MVCostoPrecio"],
    }
  )
  .refine(
    (data) => {
      // Si esCostoTemporalCero = false y el costo es 0, debe fallar (solo para entradas)
      if (data.MVEsCostoTemporalCero === false && data.MVCostoPrecio === 0) {
        return false;
      }
      return true;
    },
    {
      message:
        "Cost/price must be greater than 0 or you must check the temporary zero cost option",
      path: ["MVCostoPrecio"],
    }
  );

// Factory function para crear el schema con validaciones condicionales
export const createMovementFormSchema = (tiposMovimiento: TipoMovimiento[]) => {
  return z
    .object({
      MVTipoMovimientoId: z.coerce
        .number({
          required_error: "Select the movement type",
          invalid_type_error: "Select the movement type",
        })
        .int()
        .positive(),
      invcaruniId: z.coerce
        .number({
          required_error: "Select the product",
          invalid_type_error: "Select the product",
        })
        .int()
        .positive(),
      almacenId: z.coerce
        .number({
          required_error: "Select the warehouse",
          invalid_type_error: "Select the warehouse",
        })
        .int()
        .positive(),
      ciudadId: z.coerce
        .number({
          required_error: "Select the city",
          invalid_type_error: "Select the city",
        })
        .int()
        .positive(),
      MVClienteId: z.coerce.number().optional(),
      MVProveedorId: z.coerce.number().optional(),
      MVLote: z.coerce.number().min(1, "Lot must be greater than 0").optional(),
      MVFecha: z
        .date({
          required_error: "Select the movement date",
        })
        .refine(
          (fecha) => {
            const hoy = new Date();
            const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

            return fecha >= inicioMes && fecha <= hoy;
          },
          {
            message:
              "Date must be between the start of the current month and today",
          }
        ),
      MVCantidad: z.coerce
        .number()
        .min(0.01, "Quantity must be greater than 0")
        .optional(),
      MVCostoPrecio: z.coerce
        .number()
        .min(0, "Cost/price must be greater than or equal to 0"),
      MVEsCostoTemporalCero: z.boolean().default(false),
      MVCostoSalida: z.coerce
        .number()
        .min(0, "Sale cost must be greater than or equal to 0")
        .optional(),
      MVNroDocumento: z.coerce
        .number({
          required_error: "Document number is required",
          invalid_type_error: "Document number must be a positive integer",
        })
        .int()
        .positive(),
      MVPedido: z.coerce
        .number({
          required_error: "Purchase Order is required",
          invalid_type_error: "Purchase Order must be a positive integer",
        })
        .int()
        .positive(),
      MVDescuento: z.coerce.number().min(0).default(0),
      MVImpuesto: z.coerce.number().min(0).default(0),
      // Nuevos campos para salida manual
      modoSalida: z
        .enum(["automatico", "manual"])
        .optional()
        .default("automatico"),
      lotesManual: z
        .array(
          z.object({
            lote: z.number(),
            cantidad: z.number(),
          })
        )
        .optional(),
    })
    .refine(
      (data) => {
        // Si es salida manual, lotesManual es requerido
        if (data.modoSalida === "manual") {
          return data.lotesManual && data.lotesManual.length > 0;
        }
        return true;
      },
      {
        message: "You must select at least one lot when exit mode is manual",
        path: ["lotesManual"],
      }
    )
    .refine(
      (data) => {
        // Si NO es salida manual ni automatica, lote es requerido
        if (data.modoSalida !== "manual" && data.modoSalida !== "automatico") {
          return data.MVLote !== undefined && data.MVLote > 0;
        }
        return true;
      },
      {
        message: "Lot number is required",
        path: ["MVLote"],
      }
    )
    .refine(
      (data) => {
        // Si NO es salida manual, cantidad es requerida
        if (data.modoSalida !== "manual") {
          return data.MVCantidad !== undefined && data.MVCantidad > 0;
        }
        return true;
      },
      {
        message: "Quantity is required",
        path: ["MVCantidad"],
      }
    )
    .refine(
      (data) => {
        // Si esCostoTemporalCero = true, entonces costoPrecio debe ser 0
        if (data.MVEsCostoTemporalCero === true && data.MVCostoPrecio !== 0) {
          return false;
        }
        return true;
      },
      {
        message: "Cost/price must be 0 when marked as temporary zero cost",
        path: ["MVCostoPrecio"],
      }
    )
    .refine(
      (data) => {
        // Si esCostoTemporalCero = false y el costo es 0, debe fallar (solo para entradas)
        if (data.MVEsCostoTemporalCero === false && data.MVCostoPrecio === 0) {
          return false;
        }
        return true;
      },
      {
        message:
          "Cost/price must be greater than 0 or you must check the temporary zero cost option",
        path: ["MVCostoPrecio"],
      }
    )
    .superRefine((data, ctx) => {
      // Only validate if user has selected a movement type
      if (!data.MVTipoMovimientoId || data.MVTipoMovimientoId <= 0) {
        return; // Skip these validations until movement type is selected
      }

      const tipo = tiposMovimiento.find(
        (t) => t.TId === data.MVTipoMovimientoId
      );

      // Check proveedor requirement
      if (tipo?.TProv === true) {
        if (data.MVProveedorId === undefined || data.MVProveedorId <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Supplier is required",
            path: ["MVProveedorId"],
          });
        }
      }

      // Check cliente requirement (runs regardless of proveedor check result)
      if (tipo?.TTipo === 2) {
        if (data.MVClienteId === undefined || data.MVClienteId <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Customer is required",
            path: ["MVClienteId"],
          });
        }
      }
    });
};

// Schema por defecto (sin validaciones condicionales) para compatibilidad
// Se recomienda usar createMovementFormSchema con tiposMovimiento
export const movementFormSchema = baseMovementFormSchema;

export type MovementFormData = z.infer<typeof baseMovementFormSchema>;
