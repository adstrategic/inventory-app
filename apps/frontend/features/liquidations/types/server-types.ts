// The liquidations list is a filtered view of purchase orders (MAIN only), so
// it reuses the purchase-order server types rather than restating them.
export type {
  ServerPurchaseOrder,
  ServerPurchaseOrdersResponse,
} from "@/features/purchase-orders/types/server-types";

export interface ServerLiquidationLine {
  amount: number;
  label: string;
}

export interface ServerLiquidationSalesRow {
  amount: number;
  invoiceNumber: string;
}

/** Response of GET /api/inventario/liquidations/:secuencia. */
export interface ServerLiquidation {
  /** ISO date of the first package-list reception; null when there are none. */
  arrivalDate: string | null;
  /** Physical boxes still in stock for the lot; 0 means fully liquidated. */
  boxesLeft: number;
  /**
   * Boxes still expected on the PO: max(0, Σ ordered − Σ arrived). Over-receive
   * clamps to 0.
   */
  boxesLeftToArrive: number;
  expenses: ServerLiquidationLine[];
  expensesSubtotal: number;
  /** totalSales - totalExpenses. */
  grandTotal: number;
  inventorySubtotal: number;
  /**
   * The subtotal is not fully backed by supplier invoices: either none has been
   * registered, or some receptions are still awaiting theirs.
   */
  inventorySubtotalIsEstimated: boolean;
  /** Free-text liquidation notes stored on the purchase order; null when none. */
  notes: string | null;
  purchaseOrderNumber: number;
  purchaseOrderSecuencia: number;
  sales: ServerLiquidationSalesRow[];
  supplierName: string;
  totalBoxes: number;
  /** inventorySubtotal + expensesSubtotal. */
  totalExpenses: number;
  totalSales: number;
}
