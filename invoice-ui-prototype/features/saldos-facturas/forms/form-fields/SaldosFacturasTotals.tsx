"use client";

import { useMemo } from "react";
import type { SaldosFacturaItem } from "../../schemas/saldos-factura-schema";

interface SaldosFacturaTotalsProps {
  items: SaldosFacturaItem[];
}

export function SaldosFacturaTotals({ items }: SaldosFacturaTotalsProps) {
  const totals = useMemo(() => {
    let total = 0;

    items.forEach((item) => {
      // Skip invalid items
      if (!item.FUInvcaruniId || !item.FUVrUnitario) {
        return;
      }

      // For manual invoices: quantity is always 1
      const quantity = 1;
      const lineTotal = item.FUVrUnitario * quantity;
      total += lineTotal;
    });

    return {
      total,
    };
  }, [items]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-between border-t pt-2">
        <span className="font-semibold text-base">Total:</span>
        <span className="font-bold text-lg">
          {formatCurrency(totals.total)}
        </span>
      </div>
    </div>
  );
}
