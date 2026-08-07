"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { formatearFecha } from "@/lib/utils";
import { PurchaseOrderMultiSelect } from "./PurchaseOrderMultiSelect";
import type {
  ServerEligiblePackageList,
  ServerEligiblePurchaseOrder,
} from "../../types/server-types";

interface PayableInvoicePurchaseOrderSectionProps {
  selectedPOs: ServerEligiblePurchaseOrder[];
  selectedPlgIds: Set<number>;
  onTogglePurchaseOrder: (po: ServerEligiblePurchaseOrder) => void;
  onTogglePackageList: (
    po: ServerEligiblePurchaseOrder,
    pl: ServerEligiblePackageList,
  ) => void;
  /** Root-level error of the packageLists field array, if any. */
  error?: string;
}

/**
 * Purchase-order and package-list selection. A PO with a single pending
 * package list is included whole; POs with several get a picker so the invoice
 * can cover only the receptions it actually pays for.
 */
export function PayableInvoicePurchaseOrderSection({
  selectedPOs,
  selectedPlgIds,
  onTogglePurchaseOrder,
  onTogglePackageList,
  error,
}: PayableInvoicePurchaseOrderSectionProps) {
  return (
    <div className="space-y-4">
      <PurchaseOrderMultiSelect
        selected={selectedPOs}
        onToggle={onTogglePurchaseOrder}
      />

      {error && <p className="text-sm font-medium text-destructive">{error}</p>}

      <p className="text-xs text-muted-foreground">
        Only issued main purchase orders with at least one package list pending
        cost appear here. Secondary (service) purchase orders are invoiced from
        their own detail page.
      </p>

      {/* Package-list pickers for POs with more than one pending reception */}
      {selectedPOs
        .filter((po) => po.packageLists.length > 1)
        .map((po) => (
          <div key={po.POGId} className="rounded-md border p-3 space-y-2">
            <p className="text-sm font-medium">
              PO #{po.POGNro} — select the package lists covered by this invoice
            </p>
            {po.packageLists.map((pl) => (
              <label
                key={pl.PLGId}
                className="flex items-center gap-2 text-sm cursor-pointer"
              >
                <Checkbox
                  checked={selectedPlgIds.has(pl.PLGId)}
                  onCheckedChange={() => onTogglePackageList(po, pl)}
                />
                <span>
                  Package list #{pl.PLGNro} —{" "}
                  {formatearFecha(pl.PLGFechaRecepcion)} (
                  {pl.packageListU.length} item
                  {pl.packageListU.length === 1 ? "" : "s"})
                </span>
              </label>
            ))}
          </div>
        ))}
    </div>
  );
}
