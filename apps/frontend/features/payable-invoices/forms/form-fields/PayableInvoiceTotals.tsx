"use client";

import { Control, useWatch } from "react-hook-form";
import { formatearMoneda } from "@/lib/utils";
import type { RegisterPayableInvoiceFormData } from "../../schemas/payable-invoice-schema";

interface PayableInvoiceTotalsProps {
  control: Control<RegisterPayableInvoiceFormData>;
}

/**
 * Invoice totals. Payable invoices carry no tax of their own, so the gross
 * total is the sum of the line nets — the same arithmetic the backend applies.
 */
export function PayableInvoiceTotals({ control }: PayableInvoiceTotalsProps) {
  const groups = useWatch({ control, name: "packageLists" }) ?? [];

  let lineCount = 0;
  const total = groups.reduce((sum, group) => {
    const groupTotal = (group?.lineas ?? []).reduce((groupSum, linea) => {
      lineCount += 1;
      const price = Number(linea?.vrUnitario ?? 0);
      return (
        groupSum +
        Number(linea?.cantidad ?? 0) * (Number.isFinite(price) ? price : 0)
      );
    }, 0);
    return sum + groupTotal;
  }, 0);

  return (
    <div className="space-y-2 text-sm">
      <div className="flex items-center justify-between text-muted-foreground">
        <span>
          {groups.length} package list{groups.length === 1 ? "" : "s"} ·{" "}
          {lineCount} line{lineCount === 1 ? "" : "s"}
        </span>
      </div>
      <div className="flex items-center justify-between text-lg font-bold">
        <span>Total</span>
        <span>{formatearMoneda(total)}</span>
      </div>
    </div>
  );
}
