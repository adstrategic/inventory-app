import { z } from "zod";
import { TipoMovimiento } from "@/features/movement-types";

/** One line: product, quantity, cost/price. Entry uses MVLote; exit manual uses lotesManual. */
export const lineaSchema = z.object({
  invcaruniId: z.coerce
    .number({ required_error: "Select the product" })
    .int()
    .positive(),
  MVCantidad: z.coerce.number().min(0.01, "Quantity must be greater than 0"),
  MVCostoPrecio: z.coerce
    .number()
    .min(0, "Cost/price must be greater than or equal to 0"),
  MVLote: z.coerce.number().int().min(0).optional(),
  /** Lot document when using single-lot manual exit (with MVLote + MVCantidad). */
  MVLoteNroDocumento: z.string().trim().optional(),
  lotesManual: z
    .array(
      z.object({
        lote: z.number(),
        nroDocumento: z.string(),
        cantidad: z.number(),
      }),
    )
    .optional(),
});

export type LineaFormData = z.infer<typeof lineaSchema>;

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
      MVFecha: z.coerce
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
          },
        ),
      MVEsCostoTemporalCero: z.boolean().default(false),
      MVNroDocumento: z
        .string({ required_error: "Document number is required." })
        .trim()
        .max(100, { message: "Document number cannot exceed 100 characters." }),
      MVPedido: z.coerce
        .number({
          required_error: "Purchase Order is required",
          invalid_type_error: "Purchase Order must be a positive integer",
        })
        .int()
        .positive(),
      MVDescuento: z.coerce.number().min(0).default(0),
      MVImpuesto: z.coerce.number().min(0).default(0),
      modoSalida: z
        .enum(["automatico", "manual"])
        .optional()
        .default("automatico"),
      lineas: z
        .array(lineaSchema, {
          required_error: "Add at least one product item",
        })
        .min(1, "Add at least one product item"),
    })
    .superRefine((data, ctx) => {
      if (!data.MVTipoMovimientoId || data.MVTipoMovimientoId <= 0) {
        return;
      }

      const tipo = tiposMovimiento.find(
        (t) => t.TId === data.MVTipoMovimientoId,
      );
      const esSalida = tipo?.TTipo === 2;
      const entryWithoutCost = data.MVEsCostoTemporalCero === true;

      if (!data.lineas || data.lineas.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Add at least one product line",
          path: ["lineas"],
        });
        return;
      }

      data.lineas.forEach((linea, index) => {
        if (linea.invcaruniId <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Select the product",
            path: ["lineas", index, "invcaruniId"],
          });
        }
        if (linea.MVCantidad < 0.01) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Quantity must be greater than 0",
            path: ["lineas", index, "MVCantidad"],
          });
        }
        if (linea.MVCostoPrecio < 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Cost/price must be greater than or equal to 0",
            path: ["lineas", index, "MVCostoPrecio"],
          });
        }
        if (!esSalida && entryWithoutCost && linea.MVCostoPrecio !== 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Cost must be 0 when entry without cost is checked",
            path: ["lineas", index, "MVCostoPrecio"],
          });
        }
        if (!esSalida && !entryWithoutCost && linea.MVCostoPrecio === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message:
              "Cost must be greater than 0 or check the temporary zero cost option",
            path: ["lineas", index, "MVCostoPrecio"],
          });
        }
        if (esSalida && data.modoSalida === "manual") {
          const hasLotesManual =
            linea.lotesManual && linea.lotesManual.length > 0;
          const hasSingleLot =
            (linea.MVLote ?? 0) > 0 &&
            typeof linea.MVLoteNroDocumento === "string" &&
            linea.MVLoteNroDocumento.trim().length > 0;
          if (!hasLotesManual && !hasSingleLot) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Select at least one lot for this line",
              path: ["lineas", index, "lotesManual"],
            });
          } else if (hasLotesManual) {
            const totalLotes = linea.lotesManual!.reduce(
              (sum, l) => sum + l.cantidad,
              0,
            );
            if (Math.abs(totalLotes - linea.MVCantidad) > 0.001) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Lot quantities must match line quantity",
                path: ["lineas", index, "lotesManual"],
              });
            }
          }
        }
      });

      if (tipo?.TProv === true) {
        if (data.MVProveedorId === undefined || data.MVProveedorId <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Supplier is required",
            path: ["MVProveedorId"],
          });
        }
      }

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

// Type export for form data (header + lineas; each line is LineaFormData)
export type MovementFormData = z.infer<
  ReturnType<typeof createMovementFormSchema>
>;

// Backend expects one full movement per line; we build it from header + line
export type MovementFormDataSingle = Omit<MovementFormData, "lineas"> & {
  invcaruniId: number;
  MVCantidad: number;
  MVCostoPrecio: number;
  MVLote?: number;
  MVLoteNroDocumento?: string;
  MVCostoSalida?: number;
  lotesManual?: { lote: number; nroDocumento: string; cantidad: number }[];
};
