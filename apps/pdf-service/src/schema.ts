import { z } from "zod";

export const invoicePdfPayloadSchema = z.object({
  client: z.object({
    address: z.string().nullish(),
    businessName: z.string().nullish(),
    email: z.string().nullish(),
    name: z.string(),
    nit: z.string().nullish(),
    phone: z.string().nullish(),
  }),
  company: z.object({
    address: z.string().nullish(),
    email: z.string().nullish(),
    logo: z.string().nullish(),
    name: z.string(),
    nit: z.string().nullish(),
    phone: z.string().nullish(),
  }),
  invoice: z.object({
    balance: z.number().optional(),
    currency: z.string(),
    discount: z.number(),
    dueDate: z.union([z.string(), z.date()]),
    invoiceNumber: z.string(),
    issueDate: z.union([z.string(), z.date()]),
    notes: z.string().nullish(),
    purchaseOrder: z.string().nullish(),
    subtotal: z.number(),
    terms: z.string().nullish(),
    total: z.number(),
    totalPaid: z.number().optional(),
    totalTax: z.number(),
  }),
  items: z.array(
    z.object({
      description: z.string().nullish(),
      discountAmount: z.number().optional(),
      name: z.string(),
      quantity: z.number(),
      quantityUnit: z.string(),
      tax: z.number(),
      total: z.number(),
      unitPrice: z.number(),
    }),
  ),
  paymentMethod: z
    .object({
      handle: z.string(),
      type: z.string(),
    })
    .nullish(),
});

export type InvoicePdfPayload = z.infer<typeof invoicePdfPayloadSchema>;

export const receiptPdfPayloadSchema = z.object({
  client: z.object({
    email: z.string().nullish(),
    name: z.string(),
  }),
  company: z.object({
    address: z.string().nullish(),
    logo: z.string().nullish(),
    name: z.string(),
  }),
  invoice: z.object({
    balance: z.number(),
    currency: z.string(),
    invoiceNumber: z.string(),
    status: z.string(),
    total: z.number(),
    totalPaid: z.number(),
  }),
  payment: z.object({
    amount: z.number(),
    date: z.string(),
    id: z.string(),
    method: z.string(),
    notes: z.string().nullish(),
  }),
  payments: z.array(
    z.object({
      amount: z.number(),
      date: z.string(),
      method: z.string(),
    }),
  ),
});

export type ReceiptPdfPayload = z.infer<typeof receiptPdfPayloadSchema>;

/** Body for POST /generate-batch: array of invoice PDF payloads */
export const invoicePdfBatchSchema = z.object({
  payloads: z.array(invoicePdfPayloadSchema),
});

export type InvoicePdfBatchPayload = z.infer<typeof invoicePdfBatchSchema>;

/** Estimate PDF payload (same shape as invoice but documentType: "estimate", no dueDate/issueDate) */
export const estimatePdfPayloadSchema = z.object({
  client: z.object({
    address: z.string().nullish(),
    businessName: z.string().nullish(),
    email: z.string().nullish(),
    name: z.string(),
    nit: z.string().nullish(),
    phone: z.string().nullish(),
  }),
  company: z.object({
    address: z.string().nullish(),
    email: z.string().nullish(),
    logo: z.string().nullish(),
    name: z.string(),
    nit: z.string().nullish(),
    phone: z.string().nullish(),
  }),
  invoice: z.object({
    currency: z.string(),
    discount: z.number(),
    documentType: z.literal("estimate"),
    invoiceNumber: z.string(),
    notes: z.string().nullish(),
    status: z.string(),
    subtotal: z.number(),
    summary: z.string().nullish(),
    terms: z.string().nullish(),
    timelineEndDate: z.union([z.string(), z.date()]).nullish(),
    timelineStartDate: z.union([z.string(), z.date()]).nullish(),
    total: z.number(),
    totalTax: z.number(),
  }),
  items: z.array(
    z.object({
      description: z.string().nullish(),
      discount: z.number(),
      discountAmount: z.number().optional(),
      name: z.string(),
      quantity: z.number(),
      quantityUnit: z.string().nullish(),
      tax: z.number().optional(),
      total: z.number(),
      unitPrice: z.number(),
    }),
  ),
  paymentMethod: z.null(),
});

export type EstimatePdfPayload = z.infer<typeof estimatePdfPayloadSchema>;

export const facturaPdfPayloadSchema = z.object({
  adjustments: z
    .array(
      z.object({
        type: z.enum(["CREDIT_NOTE", "DEBIT_NOTE"]),
        documentNumber: z.string(),
        description: z.string(),
        amount: z.number(),
      }),
    )
    .default([]),
  client: z.object({
    address: z.string(),
    contact: z.string(),
    email: z.string(),
    name: z.string(),
    phone: z.string(),
  }),
  company: z.object({
    address: z.string(),
    email: z.string(),
    logoDataUrl: z.string(),
    name: z.string(),
    phone: z.string(),
  }),
  invoice: z.object({
    dueDate: z.string(),
    issueDate: z.string(),
    message: z.string().optional(),
    number: z.string(),
    purchaseOrder: z.string().optional(),
  }),
  items: z.array(
    z.object({
      amount: z.number(),
      description: z.string(),
      index: z.number(),
      quantity: z.number(),
      unitPrice: z.number(),
    }),
  ),
  pacaTerms: z.string(),
  totals: z.object({
    adjustedTotal: z.number().optional(),
    discount: z.number(),
    subtotal: z.number(),
    total: z.number(),
  }),
  wireTransferInstructions: z.string(),
});

export type FacturaPdfPayload = z.infer<typeof facturaPdfPayloadSchema>;

export const dispatchOrderPdfPayloadSchema = z.object({
  businessName: z.string(),
  cityInfo: z.string(),
  clientName: z.string(),
  company: z.object({
    logoDataUrl: z.string(),
  }),
  // Marks an internal variant of the document, e.g. "WAREHOUSE COPY".
  copyLabel: z.string().optional(),
  dispatchOrderNumber: z.string(),
  dropOffAddress: z.string(),
  // Optional: backend and pdf-service are deployed independently.
  dropOffCityInfo: z.string().optional(),
  issueDate: z.string(),
  items: z.array(
    z.object({
      // Warehouse copy only: the description this line will be dispatched under, when the
      // picker must take `product` but the client's paperwork says something else.
      dispatchAsDescription: z.string().optional(),
      lot: z.string(),
      // Optional: backend and pdf-service are deployed independently.
      pallets: z.number().optional(),
      product: z.string(),
      quantity: z.number(),
      totalWeightKg: z.number(),
    }),
  ),
  pacaTerms: z.string(),
  pickUpAddress: z.string(),
  poNumber: z.string().optional(),
  purchaseOrderRef: z.string().optional(),
  totalPallets: z.number().optional(),
  totalQuantity: z.number(),
  totalWeightKg: z.number(),
  vendorName: z.string(),
});

export type DispatchOrderPdfPayload = z.infer<
  typeof dispatchOrderPdfPayloadSchema
>;

export const purchaseOrderPdfPayloadSchema = z.object({
  company: z.object({
    address: z.string(),
    contact: z.string(),
    dumsNo: z.string(),
    email: z.string(),
    logoDataUrl: z.string(),
    name: z.string(),
    pacaNo: z.string(),
    phone: z.string(),
  }),
  footerNote: z.string(),
  // Null price/amount/total = no price yet (open price), printed as "-".
  items: z.array(
    z.object({
      amount: z.number().nullable(),
      description: z.string(),
      index: z.number(),
      quantity: z.number(),
      unitPrice: z.number().nullable(),
    }),
  ),
  // Optional: backend and pdf-service are deployed independently.
  notes: z.string().optional(),
  orderDate: z.string(),
  purchaseOrderNumber: z.string(),
  terms: z.object({
    negotiation: z.string(),
    payment: z.string(),
    sale: z.string(),
    ship: z.string(),
  }),
  total: z.number().nullable(),
  voided: z.boolean().optional(),
  vendor: z.object({
    contact: z.string(),
    email: z.string(),
    name: z.string(),
    phone: z.string(),
  }),
});

export type PurchaseOrderPdfPayload = z.infer<
  typeof purchaseOrderPdfPayloadSchema
>;

export const statementPdfPayloadSchema = z.object({
  clientName: z.string(),
  company: z.object({
    address: z.string(),
    dumsNo: z.string(),
    email: z.string(),
    logoDataUrl: z.string(),
    name: z.string(),
    pacaNo: z.string(),
    phone: z.string(),
  }),
  rows: z.array(
    z.object({
      amount: z.number(),
      dueDate: z.string(),
      invoiceNumber: z.string(),
      isPastDue: z.boolean(),
      issueDate: z.string(),
    }),
  ),
  statementDate: z.string(),
  total: z.number(),
});

export type StatementPdfPayload = z.infer<typeof statementPdfPayloadSchema>;

export const liquidationPdfPayloadSchema = z.object({
  arrivalDate: z.string().nullable(),
  boxesLeft: z.number(),
  boxesLeftToArrive: z.number(),
  company: z.object({
    address: z.string(),
    dumsNo: z.string(),
    email: z.string(),
    logoDataUrl: z.string(),
    name: z.string(),
    pacaNo: z.string(),
    phone: z.string(),
  }),
  expenses: z.array(
    z.object({
      amount: z.number(),
      label: z.string(),
    }),
  ),
  expensesSubtotal: z.number(),
  grandTotal: z.number(),
  inventorySubtotal: z.number(),
  /** Part of the subtotal comes from receptions with no supplier invoice yet. */
  inventorySubtotalIsEstimated: z.boolean(),
  notes: z.string().nullable(),
  purchaseOrderNumber: z.string(),
  sales: z.array(
    z.object({
      amount: z.number(),
      invoiceNumber: z.string(),
    }),
  ),
  supplierName: z.string(),
  totalBoxes: z.number(),
  totalExpenses: z.number(),
  totalSales: z.number(),
});

export type LiquidationPdfPayload = z.infer<typeof liquidationPdfPayloadSchema>;

export const productQualityPdfPayloadSchema = z.object({
  arrivalTime: z.string().optional(),
  buyer: z.string().default(""),
  buyerContacted: z.string(),
  date: z.string(),
  lot: z.string(),
  notes: z.string(),
  photos: z.array(z.string()).max(100),
  product: z.string(),
  quality: z.string(),
  quantity: z.string(),
  repackAuthorized: z.string(),
  responsable: z.string(),
  returnMade: z.string(),
  returnNumber: z.string(),
  returnValue: z.string(),
  reviewedBoxes: z.string(),
  totalBoxes: z.string(),
  vendor: z.string().default(""),
});

export type ProductQualityPdfPayload = z.infer<
  typeof productQualityPdfPayloadSchema
>;

export const priceListPdfPayloadSchema = z.object({
  dateLabel: z.string(),
  logoDataUrl: z.string(),
  items: z.array(
    z.object({
      name: z.string(),
      price: z.string(),
      quantity: z.number().nullable().optional(),
    }),
  ),
});

export type PriceListPdfPayload = z.infer<typeof priceListPdfPayloadSchema>;
