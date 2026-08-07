"use client";

import { useLotesDisponibles } from "@/features/movements";
import { cn } from "@/lib/utils";

interface SelectedLotLabelProps {
  lote?: string | number | null;
  nroDocumento?: string | null;
  productoId?: number;
  almacenId?: number;
  className?: string;
}

/**
 * Renders a lot that has already been assigned, together with how much of it is
 * left in inventory — the same information the picker shows while choosing, so
 * the number does not disappear the moment a lot is selected.
 *
 * Used wherever a lot is displayed as read-only text: dispatch order rows once
 * the item is saved (which covers automatic FIFO assignment as well as manual
 * picking), and anywhere else a chosen lot is shown back to the user.
 */
export const SelectedLotLabel = ({
  lote,
  nroDocumento,
  productoId,
  almacenId,
  className,
}: SelectedLotLabelProps) => {
  const { data: lotesDisponibles = [], isLoading } = useLotesDisponibles({
    productoId,
    almacenId,
    enabled: !!productoId && !!almacenId && lote != null,
  });

  if (lote == null || lote === "") {
    return <span className={cn("text-sm text-muted-foreground", className)}>-</span>;
  }

  const match = lotesDisponibles.find(
    (l) =>
      String(l.KLLote) === String(lote) &&
      (!nroDocumento || l.KLNroDocumento === nroDocumento),
  );

  const disponible = match ? Number(match.KLExistenciaFin) : null;

  return (
    <span className={cn("text-sm text-muted-foreground", className)}>
      Lot {String(lote)}
      {nroDocumento ? ` (Doc: ${nroDocumento})` : ""}
      {isLoading ? (
        <span className="text-xs"> · …</span>
      ) : disponible != null ? (
        <span className="text-xs"> · {disponible.toFixed(2)} available</span>
      ) : null}
    </span>
  );
};
