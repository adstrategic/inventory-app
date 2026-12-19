export interface FacturaPdfAdjustment {
  type: "CREDIT_NOTE" | "DEBIT_NOTE";
  documentNumber: string;
  description: string;
  /** Signed: negative for credit notes, positive for debit notes. */
  amount: number;
}

export interface FacturaPdfPayload {
  adjustments: FacturaPdfAdjustment[];
  client: {
    address: string;
    contact: string;
    email: string;
    name: string;
    phone: string;
  };
  company: {
    address: string;
    email: string;
    logoDataUrl: string;
    name: string;
    phone: string;
  };
  invoice: {
    dueDate: string;
    issueDate: string;
    message?: string;
    number: string;
    purchaseOrder?: string;
  };
  items: Array<{
    amount: number;
    description: string;
    index: number;
    quantity: number;
    unitPrice: number;
  }>;
  pacaTerms: string;
  totals: {
    /** total - credit notes + debit notes. */
    adjustedTotal: number;
    discount: number;
    subtotal: number;
    /** The invoice total as issued. */
    total: number;
  };
  wireTransferInstructions: string;
}

export interface DispatchOrderPdfPayload {
  /** City of the pick-up location (Miami). */
  cityInfo: string;
  /** Business name of the customer the inventory is sent to. */
  businessName: string;
  /** Name of the client (person) on the customer record. */
  clientName: string;
  company: {
    logoDataUrl: string;
  };
  /** Marks an internal variant of the document, e.g. "WAREHOUSE COPY". */
  copyLabel?: string;
  dispatchOrderNumber: string;
  /** Customer's delivery address from the dispatch order header. */
  dropOffAddress: string;
  /** Delivery city of the dispatch order header. */
  dropOffCityInfo: string;
  issueDate: string;
  items: Array<{
    /**
     * Warehouse copy only: the description this line will be dispatched under, when the
     * picker must take `product` but the client's paperwork says something else.
     */
    dispatchAsDescription?: string;
    lot: string;
    /** Typed pallets, or quantity / 70 when left empty. */
    pallets: number;
    product: string;
    quantity: number;
    totalWeightKg: number;
  }>;
  pacaTerms: string;
  pickUpAddress: string;
  /** Free-text P.O. typed in the dispatch order header. Omitted when empty. */
  poNumber?: string;
  purchaseOrderRef?: string;
  totalPallets: number;
  totalQuantity: number;
  totalWeightKg: number;
  vendorName: string;
}

export interface LiquidationPdfPayload {
  /** mm/dd/yyyy, or null when the purchase order has no receptions yet. */
  arrivalDate: string | null;
  /** Physical boxes still in stock for the lot; 0 means fully liquidated. */
  boxesLeft: number;
  /**
   * Boxes still expected on the PO: max(0, Σ ordered − Σ arrived). Used for
   * the "left to arrive" subtitle and the closed-liquidation title rule.
   */
  boxesLeftToArrive: number;
  company: {
    address: string;
    dumsNo: string;
    email: string;
    logoDataUrl: string;
    name: string;
    pacaNo: string;
    phone: string;
  };
  expenses: Array<{
    amount: number;
    label: string;
  }>;
  expensesSubtotal: number;
  /** totalSales - totalExpenses. */
  grandTotal: number;
  inventorySubtotal: number;
  /** Part of the subtotal comes from receptions with no supplier invoice yet. */
  inventorySubtotalIsEstimated: boolean;
  /** Free-text liquidation notes; null when none set. */
  notes: string | null;
  purchaseOrderNumber: string;
  sales: Array<{
    amount: number;
    invoiceNumber: string;
  }>;
  supplierName: string;
  totalBoxes: number;
  /** inventorySubtotal + expensesSubtotal. */
  totalExpenses: number;
  totalSales: number;
}

export interface PurchaseOrderPdfPayload {
  /** Stamps the document as VOIDED. */
  voided?: boolean;
  company: {
    address: string;
    /** Ship-to contact person. */
    contact: string;
    dumsNo: string;
    email: string;
    logoDataUrl: string;
    name: string;
    pacaNo: string;
    phone: string;
  };
  /** Fixed inspection / claims disclaimer printed next to the total. */
  footerNote: string;
  /** `unitPrice`/`amount` null = no price yet (open price), printed as "-". */
  items: Array<{
    amount: number | null;
    description: string;
    index: number;
    quantity: number;
    unitPrice: number | null;
  }>;
  /** Free-text notes from the purchase order; the section is omitted when blank. */
  notes?: string;
  /** mm/dd/yyyy. */
  orderDate: string;
  purchaseOrderNumber: string;
  /** Negotiated terms, free text; empty strings are omitted from the PDF. */
  terms: {
    negotiation: string;
    payment: string;
    sale: string;
    ship: string;
  };
  /** Null when any line has no price yet; printed as "-". */
  total: number | null;
  vendor: {
    contact: string;
    email: string;
    name: string;
    phone: string;
  };
}

export interface StatementPdfPayload {
  clientName: string;
  company: {
    address: string;
    dumsNo: string;
    email: string;
    logoDataUrl: string;
    name: string;
    pacaNo: string;
    phone: string;
  };
  rows: Array<{
    amount: number;
    dueDate: string;
    invoiceNumber: string;
    isPastDue: boolean;
    issueDate: string;
  }>;
  statementDate: string;
  total: number;
}

export interface PriceListPdfPayload {
  dateLabel: string;
  logoDataUrl: string;
  items: Array<{
    name: string;
    price: string;
    quantity?: number | null;
  }>;
}
