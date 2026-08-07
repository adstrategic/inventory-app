"use client";

import { Control, useWatch, type UseFormSetValue } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatearFecha, formatearMoneda } from "@/lib/utils";
import { usePeriodo } from "@/lib/context/periodo-context";
import type {
  PayableInvoicePackageListFormData,
  RegisterPayableInvoiceFormData,
} from "../../schemas/payable-invoice-schema";
import { NumericFormat } from "react-number-format";
import { numericFormatSelectAllIfZero } from "@/lib/numeric-format";

interface PayableInvoicePricingTableProps {
  control: Control<RegisterPayableInvoiceFormData>;
  setValue: UseFormSetValue<RegisterPayableInvoiceFormData>;
  /** Field-array rows — one card per covered package list. */
  groups: (PayableInvoicePackageListFormData & { id: string })[];
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

function periodLabel(periodo: { mes: number; ano: number }): string {
  return `${MONTH_NAMES[periodo.mes - 1]} ${2000 + periodo.ano}`;
}

function periodIndex(periodo: { mes: number; ano: number }): number {
  return periodo.ano * 12 + (periodo.mes - 1);
}

/** Prices differ by more than rounding noise. */
function differs(a: number, b: number): boolean {
  return Math.abs(a - b) >= 0.005;
}

/**
 * One card per covered package list, pricing every one of its items. A package
 * list is the atomic invoicing unit, so no line can be skipped.
 *
 * Lines are seeded with the price the goods were received at. Leaving them
 * alone means the supplier billed what was negotiated and no cost recalculation
 * happens at all — so the table's job is to make any *difference* obvious, and
 * to warn when that difference will land in a later period than the reception.
 */
export function PayableInvoicePricingTable({
  control,
  setValue,
  groups,
}: PayableInvoicePricingTableProps) {
  const watchedGroups = useWatch({ control, name: "packageLists" });
  const { mes, ano } = usePeriodo();
  const activePeriod = { mes, ano };

  return (
    <>
      {groups.map((group, groupIndex) => {
        const watchedLines = watchedGroups?.[groupIndex]?.lineas ?? [];
        const subtotal = group.lineas.reduce((sum, linea, lineIndex) => {
          const price = Number(watchedLines[lineIndex]?.vrUnitario ?? 0);
          return sum + linea.cantidad * (Number.isFinite(price) ? price : 0);
        }, 0);

        const anyLineDiffers = group.lineas.some((linea, lineIndex) => {
          const price = Number(watchedLines[lineIndex]?.vrUnitario ?? NaN);
          return Number.isFinite(price) && differs(price, linea.receptionPrice);
        });

        // The reception's period is already reported, so a difference cannot be
        // applied retroactively — it is recognised in the active period.
        const outOfPeriod =
          group.entryPeriod != null &&
          periodIndex(group.entryPeriod) < periodIndex(activePeriod);

        return (
          <Card key={group.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">
                PO #{group.POGNro} — Package list #{group.PLGNro} (
                {formatearFecha(group.PLGFechaRecepcion)})
              </CardTitle>
              <Badge variant="secondary">Pending invoice</Badge>
            </CardHeader>
            <CardContent>
              {anyLineDiffers && outOfPeriod && group.entryPeriod && (
                <p className="mb-3 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                  This reception belongs to {periodLabel(group.entryPeriod)},
                  which is already closed for reporting.{" "}
                  {periodLabel(activePeriod)} absorbs the difference instead:
                  the share matching units still in stock raises the average
                  cost, and the share matching units already sold is recorded as
                  a purchase price variance.
                </p>
              )}

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Unit price</TableHead>
                    <TableHead className="text-right">Net</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {group.lineas.map((linea, lineIndex) => {
                    const price = Number(
                      watchedLines[lineIndex]?.vrUnitario ?? 0,
                    );
                    const net =
                      linea.cantidad * (Number.isFinite(price) ? price : 0);
                    const fieldName =
                      `packageLists.${groupIndex}.lineas.${lineIndex}.vrUnitario` as const;
                    const lineDiffers =
                      Number.isFinite(price) &&
                      differs(price, linea.receptionPrice);

                    return (
                      <TableRow key={linea.PLUId}>
                        <TableCell>{linea.descripcion}</TableCell>
                        <TableCell className="text-right">
                          {linea.cantidad}
                        </TableCell>
                        <TableCell className="text-right">
                          <FormField
                            control={control}
                            name={fieldName}
                            render={({ field }) => (
                              <FormItem className="flex flex-col items-end gap-1">
                                <FormControl>
                                  <NumericFormat
                                    className="w-28 ml-auto"
                                    value={field.value ?? ""}
                                    onValueChange={(values) => {
                                      field.onChange(values.floatValue);
                                    }}
                                    placeholder="0,00"
                                    thousandSeparator="."
                                    decimalSeparator=","
                                    decimalScale={2}
                                    customInput={Input}
                                    {...numericFormatSelectAllIfZero(
                                      field.value ?? "",
                                    )}
                                  />
                                </FormControl>
                                {/* Only a DIFFERENCE is worth surfacing: an
                                    unchanged price means no recalculation. */}
                                {lineDiffers ? (
                                  <button
                                    type="button"
                                    className="text-xs text-amber-700 dark:text-amber-300 underline-offset-2 hover:underline"
                                    onClick={() =>
                                      setValue(
                                        fieldName,
                                        linea.receptionPrice,
                                        {
                                          shouldDirty: true,
                                          shouldValidate: true,
                                        },
                                      )
                                    }
                                  >
                                    Differs from reception (
                                    {linea.receptionPrice.toFixed(2)}) — average
                                    cost will be recalculated. Reset
                                  </button>
                                ) : (
                                  <span className="text-xs text-muted-foreground">
                                    Received at{" "}
                                    {linea.receptionPrice.toFixed(2)}
                                  </span>
                                )}
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatearMoneda(net)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              <div className="flex justify-end gap-6 mt-3 text-sm font-medium">
                <span>Subtotal</span>
                <span>{formatearMoneda(subtotal)}</span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </>
  );
}
