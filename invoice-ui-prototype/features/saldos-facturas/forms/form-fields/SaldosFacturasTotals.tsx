"use client";

import type { Factura } from "../../types/server-types";
import { formatearMoneda } from "@/lib/utils";

interface SaldosFacturaTotalsProps {
  factura?: Factura;
}

export function SaldosFacturaTotals({ factura }: SaldosFacturaTotalsProps) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between border-t pt-2">
        <span className="font-semibold text-base">Total:</span>
        <span className="font-bold text-lg">
          {formatearMoneda(factura?.FGSaldo || 0)}
        </span>
      </div>
    </div>
  );
}
