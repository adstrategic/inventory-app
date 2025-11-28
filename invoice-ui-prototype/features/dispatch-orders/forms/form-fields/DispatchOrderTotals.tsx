"use client";

import { useMemo } from "react";
import type { DispatchOrderItem } from "../../schemas/dispatch-order-schema";

interface DispatchOrderTotalsProps {
  items: DispatchOrderItem[];
}

export function DispatchOrderTotals({ items }: DispatchOrderTotalsProps) {
  const totals = useMemo(() => {
    let grossTotal = 0;
    let totalDiscounts = 0;
    let totalTax = 0;

    items.forEach((item) => {
      // Skip invalid items
      if (
        !item.DOUInvcaruniId ||
        !item.DOUCantidad ||
        item.DOUCantidad <= 0 ||
        !item.DOUVrUnitario
      ) {
        return;
      }

      // Note: Tax rate is not available here since products are not passed
      // The backend will calculate taxes correctly, this is just for display
      // Using 0 as tax rate means no tax will be shown in the preview
      // TODO: Get tax rate from product
      const taxRate = 0;

      // Calculate line subtotal (price * quantity)
      const lineSubtotal = item.DOUVrUnitario * item.DOUCantidad;
      grossTotal += lineSubtotal;

      // Calculate discount amount
      const discountAmount = lineSubtotal * (item.DOUDescuento / 100);
      totalDiscounts += discountAmount;

      // Calculate tax (only if DOUImpuesto is true and product has tax)
      if (item.DOUTieneImpuesto && taxRate > 0) {
        const amountAfterDiscount = lineSubtotal - discountAmount;
        const taxAmount = amountAfterDiscount * (taxRate / 100);
        totalTax += taxAmount;
      }
    });

    const subtotal = grossTotal - totalDiscounts;
    const total = subtotal + totalTax;

    return {
      grossTotal,
      totalDiscounts,
      subtotal,
      totalTax,
      total,
    };
  }, [items]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">Gross Total:</span>
        <span className="font-medium">{formatCurrency(totals.grossTotal)}</span>
      </div>

      {totals.totalDiscounts > 0 && (
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Total Discounts:</span>
          <span className="font-medium text-red-600">
            -{formatCurrency(totals.totalDiscounts)}
          </span>
        </div>
      )}

      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">Subtotal:</span>
        <span className="font-medium">{formatCurrency(totals.subtotal)}</span>
      </div>

      {totals.totalTax > 0 && (
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Tax (IVA):</span>
          <span className="font-medium">{formatCurrency(totals.totalTax)}</span>
        </div>
      )}

      <div className="flex justify-between border-t pt-2">
        <span className="font-semibold text-base">Total:</span>
        <span className="font-bold text-lg">
          {formatCurrency(totals.total)}
        </span>
      </div>
    </div>
  );
}
