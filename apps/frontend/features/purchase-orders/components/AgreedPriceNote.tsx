import { formatearMoneda } from "@/lib/utils";

/*
 * System-only notes for purchase orders whose invoice billed a price other than
 * the one agreed. They sit under the current figure, in the same cell, so the
 * table keeps its columns; the PDF never shows them.
 */

const noteClass = "mt-0.5 text-xs font-normal text-amber-700 dark:text-amber-400";

/** "Agreed $9.50" under a unit price or a line amount. */
export function AgreedNote({ value }: { value: number }) {
  return (
    <div className={noteClass} title="Originally agreed on the purchase order, before the supplier invoice">
      Agreed {formatearMoneda(value)}
    </div>
  );
}

/** "Invoiced 60 @ $10.00 (#12) · 40 @ $12.00 (#15)" for a line billed at several prices. */
export function InvoicedBreakdownNote({
  groups,
}: {
  groups: Array<{ quantity: number; unitPrice: number; invoiceNumbers: number[] }>;
}) {
  if (groups.length < 2) return null;
  return (
    <div className="mt-0.5 flex flex-wrap justify-end gap-x-1.5 text-xs font-normal text-muted-foreground">
      <span>Invoiced</span>
      {groups.map((group, i) => (
        <span key={group.unitPrice} className="whitespace-nowrap">
          {group.quantity} @ {formatearMoneda(group.unitPrice)}
          <span className="text-muted-foreground/70">
            {" "}
            (Inv #{group.invoiceNumbers.join(", #")})
          </span>
          {i < groups.length - 1 && " ·"}
        </span>
      ))}
    </div>
  );
}

/** "Originally agreed $950.00 · +$130.00" under a total. */
export function AgreedTotalNote({
  agreed,
  current,
}: {
  agreed: number;
  current: number;
}) {
  const difference = Math.round((current - agreed) * 100) / 100;
  return (
    <div className={noteClass}>
      Originally agreed {formatearMoneda(agreed)}
      {difference !== 0 && (
        <span className="tabular-nums">
          {" · "}
          {difference > 0 ? "+" : "−"}
          {formatearMoneda(Math.abs(difference))}
        </span>
      )}
    </div>
  );
}
