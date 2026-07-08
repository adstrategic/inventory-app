import { z } from "zod";
import { TipoMovimiento } from "@/features/movement-types";

/** One line: product, quantity, cost/price. Entry uses MVLote; exit manual uses lotesManual. */
export const lineaSchema = z.object({
  invcaruniId: z.coerce
    .number({
      required_error: "Choose a product",
      invalid_type_error: "Choose a product",
    })
    .int()
    .positive("Choose a product"),
  MVCantidad: z.coerce.number().min(0.01, "Quantity must be greater than 0"),
  MVCostoPrecio: z.coerce
    .number()
    .min(0, "Cost/price must be greater than or equal to 0"),
  /** Lot / PO identifier (aligned with Kardex KLLote / Movkar MVLote). */
  MVLote: z.string().trim().max(100).optional(),
  /** Lot document when using single-lot manual exit (with MVLote + MVCantidad). */
  MVLoteNroDocumento: z.string().trim().optional(),
  lotesManual: z
    .array(
      z.object({
        lote: z.string().trim().min(1),
        nroDocumento: z.string(),
        cantidad: z.number(),
      }),
    )
    .optional(),
  _hasAvgCost: z.boolean().optional().default(false),
});

export type LineaFormData = z.infer<typeof lineaSchema>;

// Factory function para crear el schema con validaciones condicionales
export const createMovementFormSchema = (selectedTipoMovimiento: TipoMovimiento | null, periodoMes: number, periodoAno: number) => {
  return z
    .object({
      grupoNro: z.coerce.number().int().positive().optional(),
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
            const periodoYear = 2000 + periodoAno;
            const isCurrentPeriod =
              periodoMes === hoy.getMonth() + 1 &&
              periodoYear === hoy.getFullYear();
            const inicio = new Date(periodoYear, periodoMes - 1, 1);
            const fin = isCurrentPeriod
              ? hoy
              : new Date(periodoYear, periodoMes, 0);
            return fecha >= inicio && fecha <= fin;
          },
          {
            message: "Date must be within the active period",
          },
        ),
      MVEsCostoTemporalCero: z.boolean().default(false),
      MVNroDocumento: z
        .string({ required_error: "Document number is required." })
        .trim()
        .max(100, { message: "Document number cannot exceed 100 characters." }),
      /** Header lot / PO ref for entrada (same field as Movkar.MVLote / Kardex KLLote). */
      MVLote: z.string().trim().max(100).optional(),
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

      const esSalida = selectedTipoMovimiento?.TTipo === 2;
      const esEntrada = selectedTipoMovimiento?.TTipo === 1;
      const esAjuste = selectedTipoMovimiento?.TAjusteInventario === true;
      const entryWithoutCost = data.MVEsCostoTemporalCero === true;

      if (!data.lineas || data.lineas.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Add at least one product line",
          path: ["lineas"],
        });
        return;
      }

      if (esEntrada && !data.MVLote?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Lot / PO is required",
          path: ["MVLote"],
        });
      }

      data.lineas.forEach((linea, index) => {
        if (linea.invcaruniId <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Choose a product",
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
        if (esAjuste && !esSalida && linea.invcaruniId > 0 && !linea._hasAvgCost && (linea.MVCostoPrecio ?? 0) <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Cost is required — this product has no average cost on record",
            path: ["lineas", index, "MVCostoPrecio"],
          });
        }
        if (!esSalida && !esAjuste && entryWithoutCost && linea.MVCostoPrecio !== 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Cost must be 0 when entry without cost is checked",
            path: ["lineas", index, "MVCostoPrecio"],
          });
        }
        if (!esSalida && !esAjuste && !entryWithoutCost && linea.MVCostoPrecio === 0) {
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
            Boolean(linea.MVLote?.trim()) &&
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

      if (selectedTipoMovimiento?.TProv === true) {
        if (data.MVProveedorId === undefined || data.MVProveedorId <= 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Supplier is required",
            path: ["MVProveedorId"],
          });
        }
      }

      if (selectedTipoMovimiento?.TCliente === true && !esAjuste) {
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
  MVLote?: string;
  MVLoteNroDocumento?: string;
  MVCostoSalida?: number;
  lotesManual?: { lote: string; nroDocumento: string; cantidad: number }[];
};
